CREATE TYPE "public"."order_status" AS ENUM('new', 'making', 'delivered', 'paid');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('owner', 'machinist');--> statement-breakpoint
CREATE TABLE "customers" (
	"id" serial PRIMARY KEY NOT NULL,
	"shop_id" integer NOT NULL,
	"name" text NOT NULL,
	"contact" text NOT NULL,
	"phone" text NOT NULL,
	"area" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "customers_id_shop" UNIQUE("id","shop_id")
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" serial PRIMARY KEY NOT NULL,
	"shop_id" integer NOT NULL,
	"customer_id" integer NOT NULL,
	"part_id" integer NOT NULL,
	"machinist_id" integer,
	"quantity" integer NOT NULL,
	"status" "order_status" DEFAULT 'new' NOT NULL,
	"delivery_date" date NOT NULL,
	"price" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "parts" (
	"id" serial PRIMARY KEY NOT NULL,
	"shop_id" integer NOT NULL,
	"customer_id" integer NOT NULL,
	"name" text NOT NULL,
	"material" text NOT NULL,
	"replace_by" date,
	CONSTRAINT "parts_id_customer_shop" UNIQUE("id","customer_id","shop_id")
);
--> statement-breakpoint
CREATE TABLE "shops" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"city" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"shop_id" integer NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"role" "user_role" NOT NULL,
	"password_hash" text,
	CONSTRAINT "users_email_unique" UNIQUE("email"),
	CONSTRAINT "users_id_shop" UNIQUE("id","shop_id")
);
--> statement-breakpoint
ALTER TABLE "customers" ADD CONSTRAINT "customers_shop_id_shops_id_fk" FOREIGN KEY ("shop_id") REFERENCES "public"."shops"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_part_fk" FOREIGN KEY ("part_id","customer_id","shop_id") REFERENCES "public"."parts"("id","customer_id","shop_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_machinist_fk" FOREIGN KEY ("machinist_id","shop_id") REFERENCES "public"."users"("id","shop_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "parts" ADD CONSTRAINT "parts_customer_fk" FOREIGN KEY ("customer_id","shop_id") REFERENCES "public"."customers"("id","shop_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_shop_id_shops_id_fk" FOREIGN KEY ("shop_id") REFERENCES "public"."shops"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "customers_shop_name" ON "customers" USING btree ("shop_id","name");--> statement-breakpoint
CREATE INDEX "orders_shop_delivery" ON "orders" USING btree ("shop_id","delivery_date");--> statement-breakpoint
CREATE INDEX "parts_shop_due" ON "parts" USING btree ("shop_id","replace_by");--> statement-breakpoint
CREATE INDEX "users_shop" ON "users" USING btree ("shop_id");