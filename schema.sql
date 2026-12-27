-- PostgreSQL schema derived from schema.svg. Order is named orders.
-- Requires PostgreSQL 18 or later for uuidv7().
BEGIN;

CREATE DOMAIN public.uuid_v7 AS uuid
    CHECK (VALUE IS NULL OR uuid_extract_version(VALUE) IS NOT DISTINCT FROM 7);

CREATE TABLE public.customer (
    customer_id public.uuid_v7 DEFAULT uuidv7() PRIMARY KEY,
    email text,
    name text
);

CREATE TABLE public.product (
    product_id public.uuid_v7 DEFAULT uuidv7() PRIMARY KEY,
    name text,
    category_id public.uuid_v7
);

CREATE TABLE public.orders (
    order_id public.uuid_v7 DEFAULT uuidv7() PRIMARY KEY,
    customer_id public.uuid_v7 NOT NULL REFERENCES public.customer (customer_id),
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

CREATE INDEX orders_customer_id_idx ON public.orders (customer_id);
CREATE INDEX product_variant_product_id_idx ON public.product_variant (product_id);
CREATE INDEX order_item_order_id_idx ON public.order_item (order_id);
CREATE INDEX order_item_variant_id_idx ON public.order_item (variant_id);
CREATE INDEX inventory_variant_id_idx ON public.inventory (variant_id);
CREATE INDEX payment_order_id_idx ON public.payment (order_id);
CREATE INDEX shipment_order_id_idx ON public.shipment (order_id);

COMMIT;
