-- =====================================================================
-- KasirMu — DB `master`
-- Flyway migration V2: indeks tambahan (FK & kolom filter).
-- Catatan: PK & UNIQUE (email, db_name, code, *_no, key) sudah ber-index otomatis.
-- Ref: DB-SCHEMA.md §6.1
-- =====================================================================

-- accounts
CREATE INDEX idx_accounts_owner_id    ON accounts(owner_id);
CREATE INDEX idx_accounts_role        ON accounts(role_id);

-- owners
CREATE INDEX idx_owners_status        ON owners(status);
CREATE INDEX idx_owners_paket         ON owners(current_paket_id);

-- pakets
CREATE INDEX idx_pakets_status_tier   ON pakets(status, tier);

-- paket_features (arah balik)
CREATE INDEX idx_paket_features_feature ON paket_features(feature_id);

-- RBAC (arah balik)
CREATE INDEX idx_role_perms_perm      ON role_permissions(permission_id);
CREATE INDEX idx_endpoint_perms_perm  ON endpoint_permissions(permission_id);

-- subscriptions
CREATE INDEX idx_subs_owner           ON subscriptions(owner_id);
CREATE INDEX idx_subs_paket           ON subscriptions(paket_id);
CREATE INDEX idx_subs_status          ON subscriptions(status);
CREATE INDEX idx_subs_next_billing    ON subscriptions(next_billing);
CREATE INDEX idx_changelog_sub        ON subscription_change_log(sub_id);
CREATE INDEX idx_billing_sub          ON billing_history(sub_id);
CREATE INDEX idx_billing_invoice      ON billing_history(invoice_id);

-- invoices / payments / refunds
CREATE INDEX idx_invoices_owner       ON invoices(owner_id);
CREATE INDEX idx_invoices_status_due  ON invoices(status, due_at);
CREATE INDEX idx_pay_invoice          ON payment_transactions(invoice_id);
CREATE INDEX idx_pay_owner_created    ON payment_transactions(owner_id, created_at DESC);
CREATE INDEX idx_pay_status           ON payment_transactions(status);
CREATE INDEX idx_refunds_payment      ON refunds(payment_id);

-- pending actions
CREATE INDEX idx_pa_owner             ON pending_actions(owner_id);
CREATE INDEX idx_pa_type_priority     ON pending_actions(type, priority);
