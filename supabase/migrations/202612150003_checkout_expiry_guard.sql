-- Prevent late payments from creating an order after the checkout reservation expires.
-- Late successful payments are flagged for manual refund handling.
create or replace function public.finalize_preluvd_payment(
  p_reference text,
  p_transaction_id text,
  p_provider_response jsonb default '{}'::jsonb
)
returns table(outcome text, created_order_id uuid)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_intent public.payment_intents%rowtype;
  v_listing public.listings%rowtype;
  v_order_id uuid;
begin
  select * into v_intent
  from public.payment_intents
  where paystack_ref = p_reference
  for update;

  if not found then raise exception 'Payment reference not found'; end if;

  if v_intent.status = 'paid' then
    select id into v_order_id from public.orders where paystack_ref = p_reference;
    return query select 'already_paid'::text, v_order_id;
    return;
  end if;

  if v_intent.status = 'refund_required' then
    return query select 'refund_required'::text, null::uuid;
    return;
  end if;

  if v_intent.status <> 'pending' then
    raise exception 'Payment intent is not pending';
  end if;

  select * into v_listing
  from public.listings
  where id = v_intent.listing_id
  for update;

  if not found or v_listing.status <> 'live' or v_intent.expires_at <= now() then
    update public.payment_intents
    set status = 'refund_required',
        provider_transaction_id = p_transaction_id,
        provider_response = coalesce(p_provider_response, '{}'::jsonb),
        verified_at = now()
    where id = v_intent.id;

    return query select 'refund_required'::text, null::uuid;
    return;
  end if;

  insert into public.orders (
    listing_id, buyer_id, seller_id, amount, seller_payout,
    platform_fee, status, delivery_address, paystack_ref
  )
  values (
    v_intent.listing_id, v_intent.buyer_id, v_listing.seller_id,
    v_intent.amount, v_intent.seller_payout, v_intent.platform_fee,
    'placed', v_intent.delivery_address, p_reference
  )
  returning id into v_order_id;

  insert into public.escrow (order_id, amount, seller_payout, platform_fee, status)
  values (v_order_id, v_intent.amount, v_intent.seller_payout, v_intent.platform_fee, 'held');

  update public.listings set status = 'sold' where id = v_intent.listing_id;

  update public.payment_intents
  set status = 'paid',
      provider_transaction_id = p_transaction_id,
      provider_response = coalesce(p_provider_response, '{}'::jsonb),
      verified_at = now()
  where id = v_intent.id;

  return query select 'created'::text, v_order_id;
end;
$$;

revoke all on function public.finalize_preluvd_payment(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.finalize_preluvd_payment(text, text, jsonb) to service_role;
