-- PostgreSQL schema derived from schema.svg. Order is named orders.
-- Requires PostgreSQL 18 or later for uuidv7().
BEGIN;

CREATE DOMAIN public.uuid_v7 AS uuid
    CHECK (VALUE IS NULL OR uuid_extract_version(VALUE) IS NOT DISTINCT FROM 7);

CREATE TABLE public.users (
    id uuid PRIMARY KEY,
    first_name varchar(50) NOT NULL,
    last_name varchar(50) NOT NULL,
    email varchar(254) NOT NULL UNIQUE,
    password_hash varchar(255) NOT NULL,
    role varchar(32) NOT NULL DEFAULT 'CUSTOMER',
    enabled boolean NOT NULL DEFAULT TRUE,
    locked boolean NOT NULL DEFAULT FALSE,
    email_verified boolean NOT NULL DEFAULT FALSE,
    created_at timestamptz NOT NULL,
    updated_at timestamptz NOT NULL,
    version bigint NOT NULL DEFAULT 0,
    CONSTRAINT chk_user_role CHECK (
        role IN ('CUSTOMER', 'ADMIN', 'WAREHOUSE_WORKER', 'SUPPORT_AGENT')
    )
);

CREATE TABLE public.product (
    product_id public.uuid_v7 DEFAULT uuidv7() PRIMARY KEY,
    name text,
    category_id public.uuid_v7
);

CREATE TABLE public.orders (
    order_id public.uuid_v7 DEFAULT uuidv7() PRIMARY KEY,
    customer_id uuid NOT NULL REFERENCES public.users (id),
    status text,
    total numeric(12, 2)
);

CREATE TABLE public.product_variant (
    variant_id public.uuid_v7 DEFAULT uuidv7() PRIMARY KEY,
    product_id public.uuid_v7 NOT NULL REFERENCES public.product (product_id),
    sku text,
    price numeric(12, 2)
);

CREATE TABLE public.order_item (
    order_item_id public.uuid_v7 DEFAULT uuidv7() PRIMARY KEY,
    order_id public.uuid_v7 NOT NULL REFERENCES public.orders (order_id),
    variant_id public.uuid_v7 NOT NULL REFERENCES public.product_variant (variant_id),
    quantity integer,
    unit_price numeric(12, 2)
);

CREATE TABLE public.inventory (
    inventory_id public.uuid_v7 DEFAULT uuidv7() PRIMARY KEY,
    variant_id public.uuid_v7 NOT NULL REFERENCES public.product_variant (variant_id),
    physical_stock integer,
    reserved_stock integer
);

CREATE TABLE public.payment (
    payment_id public.uuid_v7 DEFAULT uuidv7() PRIMARY KEY,
    order_id public.uuid_v7 NOT NULL REFERENCES public.orders (order_id),
    amount numeric(12, 2),
    status text
);

CREATE TABLE public.shipment (
    shipment_id public.uuid_v7 DEFAULT uuidv7() PRIMARY KEY,
    order_id public.uuid_v7 NOT NULL REFERENCES public.orders (order_id),
    tracking_number text
);

-- Primary keys and the users.email UNIQUE constraint already create indexes.
CREATE INDEX product_category_id_idx ON public.product (category_id);
CREATE INDEX product_variant_sku_idx ON public.product_variant (sku);
CREATE INDEX orders_customer_id_idx ON public.orders (customer_id);
CREATE INDEX product_variant_product_id_idx ON public.product_variant (product_id);
CREATE INDEX order_item_order_id_idx ON public.order_item (order_id);
CREATE INDEX order_item_variant_id_idx ON public.order_item (variant_id);
CREATE INDEX inventory_variant_id_idx ON public.inventory (variant_id);
CREATE INDEX payment_order_id_idx ON public.payment (order_id);
CREATE INDEX shipment_order_id_idx ON public.shipment (order_id);

COMMIT;
