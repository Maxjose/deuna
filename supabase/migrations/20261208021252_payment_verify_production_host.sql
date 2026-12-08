-- Point pg_net directly at the canonical production host.
update private.payment_config
set verify_url = 'https://www.de1na.app/api/payments/verify'
where id = 1
  and verify_url = 'https://deuna-five.vercel.app/api/payments/verify';
