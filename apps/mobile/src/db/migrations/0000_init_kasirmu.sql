CREATE TABLE `app_settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text
);
--> statement-breakpoint
CREATE TABLE `shift` (
	`id` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`outlet_id` text NOT NULL,
	`opened_at` text NOT NULL,
	`kas_awal` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `outbox` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`idempotency_key` text NOT NULL,
	`payload` text,
	`status` text NOT NULL,
	`attempts` integer NOT NULL,
	`last_error` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `discounts` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`type` text NOT NULL,
	`value` integer NOT NULL,
	`min_purchase` integer NOT NULL,
	`is_active` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `payment_methods` (
	`id` text PRIMARY KEY NOT NULL,
	`key` text NOT NULL,
	`label` text NOT NULL,
	`is_enabled` integer NOT NULL,
	`qris_image_url` text,
	`transfer_accounts` text
);
--> statement-breakpoint
CREATE TABLE `product_barcodes` (
	`id` text PRIMARY KEY NOT NULL,
	`variant_id` text NOT NULL,
	`code` text NOT NULL,
	`is_primary` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `product_stock` (
	`variant_id` text PRIMARY KEY NOT NULL,
	`stok_saat` integer NOT NULL,
	`stok_minimum` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `product_uom_conversions` (
	`id` text PRIMARY KEY NOT NULL,
	`product_id` text NOT NULL,
	`name` text NOT NULL,
	`factor` integer NOT NULL,
	`harga_jual` integer NOT NULL,
	`harga_beli` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `product_variants` (
	`id` text PRIMARY KEY NOT NULL,
	`product_id` text NOT NULL,
	`name` text NOT NULL,
	`sku` text NOT NULL,
	`harga_jual` integer NOT NULL,
	`harga_beli` integer NOT NULL,
	`stok_minimum` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `product_wholesale_tiers` (
	`id` text PRIMARY KEY NOT NULL,
	`variant_id` text NOT NULL,
	`min_qty` integer NOT NULL,
	`harga_jual` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`image_url` text,
	`category_id` text NOT NULL,
	`category_name` text NOT NULL,
	`unit` text NOT NULL,
	`base_uom_id` text NOT NULL,
	`status` text NOT NULL,
	`deskripsi` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `tax_config` (
	`id` text PRIMARY KEY NOT NULL,
	`ppn_enabled` integer NOT NULL,
	`ppn_mode` text NOT NULL,
	`ppn_rate` integer NOT NULL,
	`ppn_amount` integer NOT NULL,
	`ppn_included` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `uoms` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `member_types` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`can_credit` integer NOT NULL,
	`tenor_days` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `members` (
	`id` text PRIMARY KEY NOT NULL,
	`client_member_id` text,
	`name` text NOT NULL,
	`phone` text NOT NULL,
	`email` text NOT NULL,
	`address` text NOT NULL,
	`member_type_id` text NOT NULL,
	`member_type_name` text NOT NULL,
	`can_credit` integer NOT NULL,
	`status` text NOT NULL,
	`total_debt` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `debt_allocations` (
	`id` text PRIMARY KEY NOT NULL,
	`payment_id` text NOT NULL,
	`target_debt_id` text NOT NULL,
	`amount` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `debt_records` (
	`id` text PRIMARY KEY NOT NULL,
	`member_id` text NOT NULL,
	`type` text NOT NULL,
	`amount` integer NOT NULL,
	`outstanding` integer,
	`status` text,
	`due_date` text,
	`created_at` text NOT NULL,
	`note` text,
	`method` text
);
--> statement-breakpoint
CREATE TABLE `transaction_items` (
	`id` text PRIMARY KEY NOT NULL,
	`transaction_id` text NOT NULL,
	`idx` integer NOT NULL,
	`product_id` text NOT NULL,
	`name` text NOT NULL,
	`qty` integer NOT NULL,
	`unit` text NOT NULL,
	`harga_jual` integer NOT NULL,
	`harga_beli` integer,
	`subtotal` integer NOT NULL,
	`note` text,
	`variant_id` text,
	`uom_conversion_id` text
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` text PRIMARY KEY NOT NULL,
	`client_txn_id` text,
	`code` text NOT NULL,
	`created_at` text NOT NULL,
	`subtotal` integer NOT NULL,
	`discount` integer NOT NULL,
	`tax` integer NOT NULL,
	`total` integer NOT NULL,
	`method` text NOT NULL,
	`cash_received` integer,
	`change` integer NOT NULL,
	`cashier` text NOT NULL,
	`member_name` text NOT NULL,
	`member_id` text,
	`status` text NOT NULL,
	`credit` integer NOT NULL,
	`outlet_id` text NOT NULL,
	`outlet_name` text NOT NULL,
	`shift_id` text NOT NULL,
	`synced` integer,
	`cancel_reason` text,
	`cancelled_at` text
);
--> statement-breakpoint
CREATE TABLE `cart_draft` (
	`id` text PRIMARY KEY NOT NULL,
	`state` text
);
--> statement-breakpoint
CREATE TABLE `sync_meta` (
	`collection` text PRIMARY KEY NOT NULL,
	`cursor` text,
	`updated_at` text
);
--> statement-breakpoint
CREATE TABLE `document_sequences` (
	`doc_type` text NOT NULL,
	`period_key` text NOT NULL,
	`last_no` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`doc_type`, `period_key`)
);
