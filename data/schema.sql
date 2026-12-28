BEGIN;
CREATE TABLE shops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  name text NOT NULL,
  category text NOT NULL DEFAULT 'cafe',
  neighborhood text,
  lat double precision CHECK (lat BETWEEN -90 AND 90),
  lng double precision CHECK (lng BETWEEN -180 AND 180),
  default_language text NOT NULL DEFAULT 'en-IN',
  is_sandbox boolean NOT NULL DEFAULT true,
  simulated_today date,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE suppliers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  name text NOT NULL, contact_name text, whatsapp_number text, email text,
  lead_time_days integer NOT NULL DEFAULT 1 CHECK (lead_time_days >= 0),
  payment_terms text, neighborhood text,
  lat double precision CHECK (lat BETWEEN -90 AND 90),
  lng double precision CHECK (lng BETWEEN -180 AND 180),
  UNIQUE (shop_id, id)
);
CREATE TABLE ingredients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  supplier_id uuid, name text NOT NULL, unit text NOT NULL,
  current_qty numeric(16,4) NOT NULL DEFAULT 0,
  safety_buffer_days numeric(8,2) NOT NULL DEFAULT 1 CHECK (safety_buffer_days >= 0),
  moq_qty numeric(16,4) NOT NULL DEFAULT 1 CHECK (moq_qty > 0),
  unit_cost_inr numeric(14,4) NOT NULL DEFAULT 0 CHECK (unit_cost_inr >= 0),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (shop_id, id),
  FOREIGN KEY (shop_id, supplier_id) REFERENCES suppliers(shop_id, id)
    DEFERRABLE INITIALLY DEFERRED
);
CREATE TABLE menu_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  name text NOT NULL, category text, price_inr numeric(14,2) NOT NULL CHECK (price_inr >= 0),
  UNIQUE (shop_id, id)
);
CREATE TABLE recipes (
  shop_id uuid NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  menu_item_id uuid NOT NULL, ingredient_id uuid NOT NULL,
  qty_per_unit numeric(16,4) NOT NULL CHECK (qty_per_unit > 0),
  PRIMARY KEY (menu_item_id, ingredient_id),
  FOREIGN KEY (shop_id, menu_item_id) REFERENCES menu_items(shop_id, id) ON DELETE CASCADE,
  FOREIGN KEY (shop_id, ingredient_id) REFERENCES ingredients(shop_id, id) ON DELETE CASCADE
);
CREATE TABLE sales_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  external_bill_id text NOT NULL, menu_item_id uuid NOT NULL,
  qty numeric(12,3) NOT NULL CHECK (qty > 0),
  unit_price_inr numeric(14,2) NOT NULL CHECK (unit_price_inr >= 0),
  channel text NOT NULL, sold_at timestamptz NOT NULL,
  UNIQUE (shop_id, external_bill_id, menu_item_id),
  FOREIGN KEY (shop_id, menu_item_id) REFERENCES menu_items(shop_id, id)
);
CREATE TABLE inventory_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  ingredient_id uuid NOT NULL, delta_qty numeric(16,4) NOT NULL,
  reason text NOT NULL, ref_id uuid, created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (shop_id, ingredient_id) REFERENCES ingredients(shop_id, id) ON DELETE CASCADE
);
CREATE TABLE employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  name text NOT NULL, role text, whatsapp_number text, email text,
  monthly_salary_inr numeric(14,2) NOT NULL CHECK (monthly_salary_inr >= 0),
  joining_date date NOT NULL, UNIQUE (shop_id, id)
);
CREATE TABLE attendance_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  employee_id uuid NOT NULL, work_date date NOT NULL,
  status text NOT NULL CHECK (status IN ('present','half_day','absent','paid_leave')),
  advance_taken_inr numeric(14,2) NOT NULL DEFAULT 0 CHECK (advance_taken_inr >= 0),
  UNIQUE (employee_id, work_date),
  FOREIGN KEY (shop_id, employee_id) REFERENCES employees(shop_id, id) ON DELETE CASCADE
);
CREATE TABLE pending_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  channel text NOT NULL CHECK (channel IN ('whatsapp','email')),
  action_type text NOT NULL, recipient_name text, recipient_contact text NOT NULL,
  subject text, body text NOT NULL, structured_payload jsonb NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'awaiting_confirmation'
    CHECK (status IN ('awaiting_confirmation','confirmed_sent','cancelled','failed')),
  is_sandbox boolean NOT NULL DEFAULT true, actual_sent_to text,
  created_at timestamptz NOT NULL DEFAULT now(), resolved_at timestamptz
);
CREATE TABLE audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  actor text NOT NULL, event_type text NOT NULL, external_message_id text,
  is_sandbox boolean NOT NULL DEFAULT true, details jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sales_shop_time_idx ON sales_orders(shop_id, sold_at);
CREATE INDEX ledger_shop_time_idx ON inventory_ledger(shop_id, created_at);
CREATE INDEX actions_shop_status_idx ON pending_actions(shop_id, status);
CREATE INDEX audit_shop_time_idx ON audit_logs(shop_id, created_at);
COMMIT;
