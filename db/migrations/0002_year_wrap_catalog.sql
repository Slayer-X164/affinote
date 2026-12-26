INSERT INTO public.templates (template_id, price, st_price, is_free)
SELECT 'year-wrap', 69, 69, false
WHERE NOT EXISTS (
	SELECT 1
	FROM public.templates
	WHERE template_id = 'year-wrap'
		OR template_id LIKE 'year-wrap--%'
);
