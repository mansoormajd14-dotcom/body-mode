import { paypal } from '../lib/paypal.mjs';

const project =
  'https://fwqrmzzxfucamfiznqvp.supabase.co';

const allowedOrigins = new Set([
  'https://bodymode.net',
  'https://deploy-preview-2--rad-cat-6cbea2.netlify.app'
]);

export const config = {
  path: '/api/delete-account'
};

function reply(body, status = 200) {
  return Response.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store'
    }
  });
}

export default async function handler(req) {
  try {
    if (req.method !== 'POST') {
      return reply({
        error: 'Method not allowed'
      }, 405);
    }

    const origin = req.headers.get('origin');

    if (!allowedOrigins.has(origin) || new URL(req.url).origin !== origin) {
      return reply({
        error: 'Invalid origin'
      }, 403);
    }

    const secret =
      process.env.SUPABASE_SERVICE_ROLE_KEY;

    const auth =
      req.headers.get('authorization');

    if (!secret) {
      return reply({
        error: 'Server configuration missing'
      }, 503);
    }

    if (!auth || !/^Bearer \S+$/.test(auth)) {
      return reply({
        error: 'Please sign in again'
      }, 401);
    }

    const userResponse = await fetch(
      `${project}/auth/v1/user`,
      {
        headers: {
          apikey: secret,
          Authorization: auth
        }
      }
    );

    if (!userResponse.ok) {
      return reply({
        error: 'Invalid session'
      }, 401);
    }

    const user = await userResponse.json();

    if (!user.id || req.headers.get('x-confirm-user') !== user.id) {
      return reply({
        error: 'Invalid user'
      }, 401);
    }

    const headers = {
      apikey: secret,
      Authorization: `Bearer ${secret}`,
      'Content-Type': 'application/json'
    };

    const preview = origin !== 'https://bodymode.net' ||
      (process.env.CONTEXT && process.env.CONTEXT !== 'production');
    if (preview && process.env.BM_PREVIEW_TEST_USER_ID !== user.id) {
      return reply({ error: 'Only the designated disposable test account is allowed here.' }, 403);
    }

    const billingResponse = await fetch(
      project + '/rest/v1/rpc/bm_deletion_snapshot',
      { headers, method: 'POST', body: JSON.stringify({ uid: user.id }) }
    );

    if (!billingResponse.ok) {
      throw new Error(
        'Could not verify billing status'
      );
    }

    const subscriptions =
      await billingResponse.json();

    if (!Array.isArray(subscriptions) || subscriptions.length > 1) {
      throw new Error('Unexpected billing records');
    }
    for (const subscription of subscriptions) {
      if (preview || process.env.PAYPAL_LIVE_ENABLED !== 'true') {
        return reply({ error: 'Billing cannot be processed in this environment.' }, 409);
      }
      if (!subscription.subscription_id) {
        return reply({ error: 'Checkout is unresolved. Please contact support before deleting your account.' }, 409);
      }

      const call = await paypal(process.env);

      const path =
        '/v1/billing/subscriptions/' +
        encodeURIComponent(
          subscription.subscription_id
        );

      const details = await call(path);

      if (details.custom_id !== user.id || details.id !== subscription.subscription_id || !subscription.plan_id || details.plan_id !== subscription.plan_id) {
        throw new Error(
          'Subscription ownership mismatch'
        );
      }

      let finalStatus = details.status;
      if (
        !['CANCELLED', 'EXPIRED'].includes(
          details.status
        )
      ) {
        if (!['ACTIVE', 'SUSPENDED'].includes(details.status)) {
          return reply({ error: 'Checkout is unresolved. Contact support to resolve it before deleting your account.' }, 409);
        }
        await call(
          path + '/cancel',
          {
            reason:
              'Account deletion requested by member'
          },
          'delete-account-' +
            subscription.subscription_id
        );

        const confirmed = await call(path);

        if (
          confirmed.id !== details.id || confirmed.custom_id !== user.id || confirmed.plan_id !== details.plan_id ||
          !['CANCELLED', 'EXPIRED'].includes(
            confirmed.status
          )
        ) {
          throw new Error(
            'Subscription cancellation not confirmed'
          );
        }
        finalStatus = confirmed.status;
      }

      // Compare-and-swap prevents stale checks from expiring a new purchase.
      // The database guard also covers new checkouts after this sync.
      const sync = await fetch(project + '/rest/v1/rpc/bm_sync_paypal', {
        method: 'POST', headers,
        body: JSON.stringify({
          uid: user.id, sid: subscription.subscription_id, rev: subscription.revision,
          st: finalStatus, paid_until: null, block_sale: false
        })
      });
      if (!sync.ok || await sync.json() !== true) {
        return reply({ error: 'Billing changed. Check your membership and retry deletion.' }, 409);
      }
    }

    const deletion = await fetch(
      `${project}/auth/v1/admin/users/${encodeURIComponent(user.id)}`,
      {
        method: 'DELETE',
        headers
      }
    );

    if (!deletion.ok) {
      throw new Error(
        'Account deletion failed'
      );
    }

    return reply({
      success: true
    });

  } catch (error) {
    console.error(
      'Account deletion failed:',
      error.message
    );

    return reply({
      error:
        'Unable to delete account. Please try again or contact support.'
    }, 502);
  }
}
