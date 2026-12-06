SELECT COALESCE(json_agg(row_to_json(catalog) ORDER BY catalog.display_order), '[]'::json)
FROM (
    SELECT id, name, country, year, description, credits, artwork, display_order
    FROM exhibits
) AS catalog;
