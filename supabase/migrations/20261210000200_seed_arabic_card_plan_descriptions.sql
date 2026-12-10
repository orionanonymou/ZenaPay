update public.card_plans
set description_ar = case product
  when 'Express' then 'بطاقة سريعة للاشتراكات والمدفوعات اليومية.'
  when 'Standard' then 'بطاقة طويلة الأجل لمدفوعاتك الدولية المنتظمة.'
  else description_ar
end,
updated_at = now()
where product in ('Express', 'Standard');
