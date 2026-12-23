# Private Customer Matching

The Chrome preview calls `preview-link` after an email or Google member completes their profile, on account visits, when opening My Orders and on signed-in cart loads. The client sends an empty object with the session bearer. Matching runs in the background, including when setup began in the cart. A failed lookup never redirects to store login or submits checkout.

Only the private customer project runs this function. It verifies the bearer through Supabase Auth and checks the current session and profile inside PostgreSQL. The service-only RPC owns the writes to `account_private.preview_customer_links`. No secret or match outcome goes back to the client. Ecwid calls are GET requests to the configured store. The service has no customer creation, update, sign-on or order submission path.

| State | Meaning |
| --- | --- |
| pending | Lookup started or no Ecwid record exists. The next account or cart visit after one minute can retry. |
| matched | One exact normalized email match, confirmed by an independent read of that ID. This is a private association only. |
| verified | An independently verified binding already exists in the account service. |
| review | Conflicting IDs, duplicates or changed contact details. No automated reassignment. |

A verified mailbox does not establish ownership of historical orders. The order service continues to require its own verified binding. The pilot allowlist and existing Ecwid billing, customers and settings are unchanged. No worker is scheduled when a customer is offline.

## Validation

Run `node --test preview-link/test.mjs` from the auth directory. Run `python preview-link/test_sql.py` to generate rollback-only fixtures for a staging database. Build with `sh build-preview.sh`, then run `python test_signup_shipping.py` with Chromium. Browser tests use fictional identities and simulated providers.

The following admin-only query checks aggregate outcomes without displaying customer data.

```sql
select state, count(*) as members, max(checked_at) as last_check
from account_private.preview_customer_links
group by state;
```

To stop matching in the browser, return to the previous private extension build. Neither the production site nor Ecwid needs a change.
