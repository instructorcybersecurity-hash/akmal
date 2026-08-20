-- ====================================================================
-- HAPPENINGS ERP ENTERPRISE - PRODUCTION SUPABASE / POSTGRESQL SCHEMA
-- ====================================================================
-- Hostinger PostgreSQL / Supabase SQL initialization script
-- Author: Atmos Soft Sols Development Team

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. SYSTEM SETTINGS & WHITE LABELING TABLE
CREATE TABLE IF NOT EXISTS system_settings (
    id VARCHAR(50) PRIMARY KEY DEFAULT 'default',
    app_name VARCHAR(255) DEFAULT 'Happenings ERP',
    company_name VARCHAR(255) DEFAULT 'Happenings Events Co. (Pvt) Ltd.',
    logo_url TEXT DEFAULT '',
    welcome_message TEXT DEFAULT 'Welcome Admin & Operations Team',
    footer_text TEXT DEFAULT 'Developed by Atmos Soft Sols Development Team',
    support_email VARCHAR(255) DEFAULT 'support@happenings.pk',
    support_phone VARCHAR(50) DEFAULT '+92 300 1234567',
    currency VARCHAR(10) DEFAULT 'PKR',
    tax_percentage NUMERIC(5,2) DEFAULT 16.00,
    booking_prefix VARCHAR(20) DEFAULT 'HP-2026-',
    quotation_prefix VARCHAR(20) DEFAULT 'HP-QT-',
    invoice_prefix VARCHAR(20) DEFAULT 'HP-INV-',
    event_categories JSONB DEFAULT '["Mehndi", "Barat", "Walima", "Engagement", "Birthday", "Aqeeqah", "Dua-e-Khair", "Corporate", "Conference", "Exhibition", "Others"]'::jsonb,
    cities_list JSONB DEFAULT '["Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta", "Sialkot", "Gujranwala"]'::jsonb,
    payment_methods JSONB DEFAULT '["Cash", "Bank Transfer", "EasyPaisa", "JazzCash", "Online Transfer", "Cheque"]'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Seed System Settings
INSERT INTO system_settings (id, app_name, company_name, welcome_message, footer_text)
VALUES (
    'default',
    'Happenings ERP',
    'Happenings Events Co. (Pvt) Ltd.',
    'Welcome Admin & Operations Team',
    'Developed by Atmos Soft Sols Development Team'
)
ON CONFLICT (id) DO NOTHING;

-- 2. OPERATOR USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'STAFF',
    phone VARCHAR(50),
    profile_image TEXT,
    recovery_question TEXT,
    recovery_answer TEXT,
    recovery_key VARCHAR(100),
    status VARCHAR(20) DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Seed Users
INSERT INTO users (id, name, email, password_hash, role, phone, recovery_question, recovery_answer, recovery_key)
VALUES 
('u-0', 'Lead Developer', 'developer@happenings.pk', 'Abbasi@53900', 'DEVELOPER', '+92 300 0000000', 'What is the secret developer code?', 'Abbasi53900', 'DEV-KEY-9999'),
('u-1', 'Sarah Jenkins', 'sarah@happenings.co', 'password123', 'SUPER_ADMIN', '555-0100', 'What is your primary school?', 'Central School', 'HAPP-SEC-554199'),
('u-2', 'David Miller', 'david@happenings.co', 'password123', 'EVENT_MANAGER', '555-0101', 'What was the brand of your first car?', 'Honda', 'HAPP-SEC-721499'),
('u-3', 'Elena Rostova', 'elena@happenings.co', 'password123', 'ACCOUNTANT', '555-0102', 'What is your mother''s maiden name?', 'Rostov', 'HAPP-SEC-123456'),
('u-4', 'Marcus Chen', 'marcus@happenings.co', 'password123', 'INVENTORY_MANAGER', '555-0103', 'What city were you born in?', 'Singapore', 'HAPP-SEC-987654'),
('u-5', 'Jessica Alba', 'jessica@gmail.com', 'password123', 'CLIENT', '555-0199', 'What is the name of your first pet?', 'Buddy', 'HAPP-SEC-555555')
ON CONFLICT (email) DO NOTHING;

-- 3. CLIENTS DIRECTORY
CREATE TABLE IF NOT EXISTS clients (
    id VARCHAR(50) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    name VARCHAR(255) NOT NULL,
    company_name VARCHAR(255),
    phone VARCHAR(50) NOT NULL,
    whatsapp VARCHAR(50),
    alt_phone VARCHAR(50),
    email VARCHAR(255) UNIQUE NOT NULL,
    cnic VARCHAR(50),
    address TEXT,
    city VARCHAR(100),
    area VARCHAR(100),
    maps_link TEXT,
    reference_source VARCHAR(100),
    notes TEXT,
    total_events INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Seed Clients
INSERT INTO clients (id, name, company_name, phone, email, address, notes, total_events)
VALUES
('c-1', 'Jessica Alba', 'Alba Cosmetics', '555-0199', 'jessica@gmail.com', 'Beverly Hills, CA', 'Prefers elegant rose-gold themes and premium floral arrangements.', 2),
('c-2', 'Robert Downey', 'Stark Industries', '555-9988', 'robert@stark.com', 'Malibu, CA', 'Corporate client. Heavy focus on AV equipment and sleek decor.', 1)
ON CONFLICT (email) DO NOTHING;

-- 4. CRM LEADS
CREATE TABLE IF NOT EXISTS leads (
    id VARCHAR(50) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    client_id VARCHAR(50) REFERENCES clients(id) ON DELETE CASCADE,
    source VARCHAR(100),
    requirement TEXT,
    status VARCHAR(50) DEFAULT 'NEW',
    follow_up_date TIMESTAMP WITH TIME ZONE,
    assigned_to VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. WAREHOUSE INVENTORY
CREATE TABLE IF NOT EXISTS inventory_items (
    id VARCHAR(50) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    stock_quantity INT DEFAULT 0,
    available_quantity INT DEFAULT 0,
    reserved_quantity INT DEFAULT 0,
    damaged_quantity INT DEFAULT 0,
    image_url TEXT,
    purchase_price NUMERIC(12,2) DEFAULT 0,
    rental_price NUMERIC(12,2) DEFAULT 0,
    supplier VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Seed Inventory
INSERT INTO inventory_items (id, name, category, stock_quantity, available_quantity, reserved_quantity, damaged_quantity, rental_price, purchase_price)
VALUES
('inv-1', 'Tiffany Gold Accent Chairs', 'Furniture', 250, 150, 100, 0, 12, 45),
('inv-2', 'Shure QLXD Wireless Vocal Mic', 'AV Equipment', 10, 6, 4, 0, 75, 950),
('inv-3', 'RGBW LED Outdoor Up-Light', 'Lighting', 60, 40, 20, 0, 25, 120)
ON CONFLICT (id) DO NOTHING;

-- 6. SALES BOOKINGS
CREATE TABLE IF NOT EXISTS bookings (
    id VARCHAR(50) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    booking_number VARCHAR(100),
    client_id VARCHAR(50) REFERENCES clients(id) ON DELETE CASCADE,
    event_name VARCHAR(255) NOT NULL,
    event_category VARCHAR(100),
    event_date DATE NOT NULL,
    start_time VARCHAR(20),
    end_time VARCHAR(20),
    guest_count INT DEFAULT 0,
    theme VARCHAR(255),
    venue VARCHAR(255) NOT NULL,
    venue_address TEXT,
    services_selected JSONB DEFAULT '[]'::jsonb,
    reserved_items JSONB DEFAULT '[]'::jsonb,
    budget NUMERIC(14,2) DEFAULT 0,
    advance_paid NUMERIC(14,2) DEFAULT 0,
    remaining_balance NUMERIC(14,2) DEFAULT 0,
    status VARCHAR(50) DEFAULT 'INQUIRY',
    dispatch_status VARCHAR(50) DEFAULT 'PENDING',
    internal_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Seed Bookings
INSERT INTO bookings (id, client_id, event_name, event_date, venue, guest_count, budget, status)
VALUES
('b-1', 'c-1', 'Alba Rose Gold Birthday Soiree', CURRENT_DATE + INTERVAL '5 days', 'Sunset Villa Gardens, Malibu', 120, 15000, 'CONFIRMED'),
('b-2', 'c-2', 'Stark Tech Summit Afterparty', CURRENT_DATE + INTERVAL '12 days', 'Stark Hangar Loft', 250, 45000, 'QUOTATION_SENT')
ON CONFLICT (id) DO NOTHING;

-- 7. EVENT OPERATIONS & CHECKLISTS
CREATE TABLE IF NOT EXISTS events (
    id VARCHAR(50) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    booking_id VARCHAR(50) REFERENCES bookings(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    date DATE NOT NULL,
    start_time VARCHAR(20),
    end_time VARCHAR(20),
    venue VARCHAR(255),
    description TEXT,
    timeline JSONB DEFAULT '[]'::jsonb,
    checklist JSONB DEFAULT '[]'::jsonb,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. QUOTATIONS
CREATE TABLE IF NOT EXISTS quotations (
    id VARCHAR(50) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    client_id VARCHAR(50) REFERENCES clients(id) ON DELETE CASCADE,
    booking_id VARCHAR(50) REFERENCES bookings(id) ON DELETE SET NULL,
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    total_amount NUMERIC(14,2) DEFAULT 0,
    discount NUMERIC(14,2) DEFAULT 0,
    final_amount NUMERIC(14,2) DEFAULT 0,
    status VARCHAR(50) DEFAULT 'DRAFT',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. VENDORS & SUPPLIERS
CREATE TABLE IF NOT EXISTS vendors (
    id VARCHAR(50) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    name VARCHAR(255) NOT NULL,
    company VARCHAR(255),
    phone VARCHAR(50),
    email VARCHAR(255),
    address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. VENDOR TRANSACTIONS
CREATE TABLE IF NOT EXISTS vendor_transactions (
    id VARCHAR(50) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    vendor_id VARCHAR(50) REFERENCES vendors(id) ON DELETE CASCADE,
    amount NUMERIC(14,2) NOT NULL,
    type VARCHAR(100),
    status VARCHAR(50) DEFAULT 'PENDING',
    date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 11. STAFF HR
CREATE TABLE IF NOT EXISTS staff_members (
    id VARCHAR(50) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    role VARCHAR(100),
    joining_date DATE,
    salary NUMERIC(12,2) DEFAULT 0,
    performance_rating NUMERIC(3,2) DEFAULT 5.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 12. FINANCIAL TRANSACTIONS LEDGER
CREATE TABLE IF NOT EXISTS financial_transactions (
    id VARCHAR(50) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    type VARCHAR(20) NOT NULL CHECK (type IN ('INCOME', 'EXPENSE')),
    category VARCHAR(100) NOT NULL,
    amount NUMERIC(14,2) NOT NULL,
    date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    reference_id VARCHAR(100),
    description TEXT,
    status VARCHAR(50) DEFAULT 'COMPLETED'
);

-- 13. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(50) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    type VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    read BOOLEAN DEFAULT FALSE
);

-- 14. AUDIT LOGS
CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(50) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    username VARCHAR(255),
    role VARCHAR(50),
    action VARCHAR(100),
    module VARCHAR(100),
    details TEXT,
    ip_address VARCHAR(50)
);

-- 15. SUPABASE STORAGE BUCKETS (If storage schema exists)
INSERT INTO storage.buckets (id, name, public)
VALUES 
('documents', 'documents', true),
('inventory', 'inventory', true),
('avatars', 'avatars', true),
('assets', 'assets', true)
ON CONFLICT (id) DO NOTHING;

-- ENABLE ROW LEVEL SECURITY (RLS)
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- ALLOW PUBLIC / AUTHENTICATED ACCESS FOR ERP OPERATORS
CREATE POLICY "Allow full access for authenticated operators" ON system_settings FOR ALL USING (true);
CREATE POLICY "Allow full access for authenticated operators" ON users FOR ALL USING (true);
CREATE POLICY "Allow full access for authenticated operators" ON clients FOR ALL USING (true);
CREATE POLICY "Allow full access for authenticated operators" ON bookings FOR ALL USING (true);
CREATE POLICY "Allow full access for authenticated operators" ON inventory_items FOR ALL USING (true);
CREATE POLICY "Allow full access for authenticated operators" ON leads FOR ALL USING (true);
CREATE POLICY "Allow full access for authenticated operators" ON events FOR ALL USING (true);
CREATE POLICY "Allow full access for authenticated operators" ON quotations FOR ALL USING (true);
CREATE POLICY "Allow full access for authenticated operators" ON vendors FOR ALL USING (true);
CREATE POLICY "Allow full access for authenticated operators" ON vendor_transactions FOR ALL USING (true);
CREATE POLICY "Allow full access for authenticated operators" ON staff_members FOR ALL USING (true);
CREATE POLICY "Allow full access for authenticated operators" ON financial_transactions FOR ALL USING (true);
CREATE POLICY "Allow full access for authenticated operators" ON notifications FOR ALL USING (true);
CREATE POLICY "Allow full access for authenticated operators" ON audit_logs FOR ALL USING (true);

-- INDEXES FOR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_bookings_client ON bookings(client_id);
CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings(event_date);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_events_booking ON events(booking_id);
CREATE INDEX IF NOT EXISTS idx_financial_type ON financial_transactions(type);
CREATE INDEX IF NOT EXISTS idx_financial_date ON financial_transactions(date);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
