-- KadaiOS synthetic showcase seed
-- Safe demo data for Crown Cafe. Run after schema.sql and crown_phase2.sql.
-- Every record is synthetic and marked as sandbox data.
BEGIN;

DO $$
DECLARE
  s record;
  supplier_id uuid;
  ingredient_id uuid;
  menu_id uuid;
  employee_id uuid;
  period_id uuid;
  d date;
  i integer;
  j integer;
  items text[] := ARRAY['Filter Kaapi','Cappuccino','Iced Latte','Cold Brew','Cortado','Vanilla Cold Coffee','Butter Croissant','Paneer Pesto Toastie','Almond Banana Loaf','Matcha Latte'];
  item_prices numeric[] := ARRAY[140,220,240,250,210,260,180,320,190,280];
  ingredient_names text[] := ARRAY['Arabica-Robusta Whole Beans','Full Cream Milk','Croissant Dough','Paneer','Pesto Sauce','Banana','Almond Flour','Matcha Powder','Takeaway Cup'];
  ingredient_units text[] := ARRAY['kg','L','kg','kg','kg','kg','kg','kg','unit'];
  salary numeric[] := ARRAY[22000,16500,15000,19000,12500,18000,14500,13000];
  employee_names text[] := ARRAY['Ravi','Priya','Karthik','Meena','Surya','Divya','Arun','Nisha'];
  employee_roles text[] := ARRAY['Head Barista','Cashier','Barista','Kitchen Lead','Floor Helper','Barista','Server','Supervisor'];
BEGIN
  FOR s IN SELECT id, name FROM shops WHERE is_sandbox = true AND name LIKE 'Crown Cafe%' LOOP
    -- Suppliers
    FOR i IN 1..4 LOOP
      INSERT INTO suppliers (shop_id,name,contact_name,whatsapp_number,email,lead_time_days,payment_terms,neighborhood,lat,lng)
      VALUES (s.id, 'Crown Demo Supplier '||i, 'Synthetic Contact '||i,
        '+9190000000'||LPAD(i::text,2,'0'), 'demo-supplier-'||i||'@example.test',
        i, 'Net 7', 'Chennai', 13.03+i*.01, 80.24+i*.01)
      ON CONFLICT DO NOTHING;
    END LOOP;

    -- Ingredients and opening inventory
    FOR i IN 1..array_length(ingredient_names,1) LOOP
      SELECT id INTO supplier_id FROM suppliers WHERE shop_id=s.id ORDER BY created_at LIMIT 1 OFFSET ((i-1)%4);
      INSERT INTO ingredients (shop_id,supplier_id,name,unit,current_qty,safety_buffer_days,moq_qty,unit_cost_inr)
      SELECT s.id,supplier_id,ingredient_names[i],ingredient_units[i],
        CASE WHEN i=1 THEN 6.2 WHEN i=2 THEN 18 ELSE 100+i*12 END, 2, CASE WHEN i<3 THEN 5 ELSE 20 END,
        CASE WHEN i=1 THEN 850 WHEN i=2 THEN 72 ELSE 100+i*8 END
      WHERE NOT EXISTS (SELECT 1 FROM ingredients x WHERE x.shop_id=s.id AND x.name=ingredient_names[i]);
    END LOOP;

    -- Menu
    FOR i IN 1..array_length(items,1) LOOP
      INSERT INTO menu_items (shop_id,name,category,price_inr)
      SELECT s.id,items[i],CASE WHEN i<=6 THEN 'Beverage' ELSE 'Food' END,item_prices[i]
      WHERE NOT EXISTS (SELECT 1 FROM menu_items x WHERE x.shop_id=s.id AND x.name=items[i]);
    END LOOP;

    -- Simple recipe mapping. Each menu item consumes beans and/or milk.
    FOR i IN 1..array_length(items,1) LOOP
      SELECT id INTO menu_id FROM menu_items WHERE shop_id=s.id AND name=items[i] LIMIT 1;
      SELECT id INTO ingredient_id FROM ingredients WHERE shop_id=s.id AND name='Arabica-Robusta Whole Beans' LIMIT 1;
      INSERT INTO recipes (shop_id,menu_item_id,ingredient_id,qty_per_unit)
      VALUES (s.id,menu_id,ingredient_id,CASE WHEN i<=6 THEN .018 ELSE .005 END)
      ON CONFLICT DO NOTHING;
      IF i IN (2,3,4,6,10) THEN
        SELECT id INTO ingredient_id FROM ingredients WHERE shop_id=s.id AND name='Full Cream Milk' LIMIT 1;
        INSERT INTO recipes (shop_id,menu_item_id,ingredient_id,qty_per_unit)
        VALUES (s.id,menu_id,ingredient_id,.18) ON CONFLICT DO NOTHING;
      END IF;
    END LOOP;

    -- Eight synthetic employees
    FOR i IN 1..8 LOOP
      INSERT INTO employees (shop_id,name,role,whatsapp_number,email,monthly_salary_inr,joining_date)
      SELECT s.id,employee_names[i],employee_roles[i],'+9191000000'||LPAD(i::text,2,'0'),
        lower(employee_names[i])||'@example.test',salary[i],'2025-01-01'
      WHERE NOT EXISTS (SELECT 1 FROM employees x WHERE x.shop_id=s.id AND x.name=employee_names[i]);
    END LOOP;

    -- Attendance for December 2026
    FOR employee_id IN SELECT id FROM employees WHERE shop_id=s.id LOOP
      FOR d IN SELECT generate_series('2026-12-01'::date,'2026-12-28'::date,'1 day')::date LOOP
        INSERT INTO attendance_logs (shop_id,employee_id,work_date,status,advance_taken_inr)
        VALUES (s.id,employee_id,d,
          CASE WHEN EXTRACT(day FROM d)::int % 13=0 THEN 'absent'
               WHEN EXTRACT(day FROM d)::int % 9=0 THEN 'half_day'
               ELSE 'present' END,
          CASE WHEN EXTRACT(day FROM d)::int=5 THEN 1000 ELSE 0 END)
        ON CONFLICT DO NOTHING;
      END LOOP;
    END LOOP;

    -- Twelve months of deterministic synthetic sales. 2026 is the showcase year.
    IF NOT EXISTS (SELECT 1 FROM sales_orders so WHERE so.shop_id=s.id) THEN
      FOR i IN 0..11 LOOP
        FOR j IN 1..10 LOOP
          SELECT id INTO menu_id FROM menu_items WHERE shop_id=s.id AND name=items[j] LIMIT 1;
          INSERT INTO sales_orders (shop_id,external_bill_id,menu_item_id,qty,unit_price_inr,channel,sold_at)
          VALUES (s.id,'CROWN-'||s.id||'-2026-'||LPAD((i+1)::text,2,'0')||'-'||j,
            menu_id, 8+(i%4)+(j%3),item_prices[j],
            CASE WHEN j%3=0 THEN 'Swiggy' WHEN j%3=1 THEN 'dine-in' ELSE 'takeaway' END,
            ('2026-'||LPAD((i+1)::text,2,'0')||'-15')::date + (j||' hours')::interval);
        END LOOP;
      END LOOP;
    END IF;

    -- Reviews
    FOR i IN 1..12 LOOP
      INSERT INTO reviews (shop_id,source,rating,review_text,reviewed_at,external_review_id)
      VALUES (s.id,'Google',CASE WHEN i%5=0 THEN 4.0 ELSE 4.5 END,
        CASE WHEN i%3=0 THEN 'Friendly service and balanced coffee.' ELSE 'Clean cafe with quick service.' END,
        ('2026-'||LPAD(((i-1)%12+1)::text,2,'0')||'-20')::date,'CROWN-REVIEW-'||s.id||'-'||i)
      ON CONFLICT DO NOTHING;
    END LOOP;

    -- December payroll review
    INSERT INTO payroll_periods (shop_id,year_month,status,total_payable_inr)
    VALUES (s.id,'2026-12-01','manager_submitted',0)
    ON CONFLICT (shop_id,year_month) DO NOTHING;
    SELECT id INTO period_id FROM payroll_periods WHERE shop_id=s.id AND year_month='2026-12-01';
    FOR employee_id IN SELECT id FROM employees WHERE shop_id=s.id LOOP
      INSERT INTO payroll_entries (payroll_period_id,employee_id,present_days,leave_days,overtime_hours,overtime_amount_inr,base_salary_inr,advance_inr,net_payable_inr)
      SELECT period_id,employee_id,24,4,6,720,e.monthly_salary_inr,1000,e.monthly_salary_inr-1000+720
      FROM employees e WHERE e.id=employee_id
      ON CONFLICT DO NOTHING;
    END LOOP;
    UPDATE payroll_periods SET total_payable_inr=(SELECT COALESCE(sum(net_payable_inr),0) FROM payroll_entries WHERE payroll_period_id=period_id)
    WHERE id=period_id;
  END LOOP;
END $$;
COMMIT;
