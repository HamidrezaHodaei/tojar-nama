CREATE TABLE IF NOT EXISTS users(id INT AUTO_INCREMENT PRIMARY KEY, username VARCHAR(100) NOT NULL UNIQUE, password_hash VARCHAR(255) NOT NULL, role ENUM('admin','manager','expert','viewer') NOT NULL);
CREATE TABLE IF NOT EXISTS companies(id INT AUTO_INCREMENT PRIMARY KEY, national_id VARCHAR(191) NOT NULL UNIQUE CHECK(length(national_id)=11), name VARCHAR(191) NOT NULL, founded VARCHAR(191) NOT NULL, years_in_industry INTEGER, province VARCHAR(191) NOT NULL, city VARCHAR(191) NOT NULL, ceo VARCHAR(191) NOT NULL, contact VARCHAR(191) NOT NULL, ceo_phone VARCHAR(30), contact_role VARCHAR(100), contact_phone VARCHAR(30), industry VARCHAR(191) NOT NULL, is_producer BOOLEAN NOT NULL DEFAULT false, is_trader BOOLEAN NOT NULL DEFAULT false, status VARCHAR(191) NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) CHARACTER SET utf8mb4;
CREATE TABLE IF NOT EXISTS products(id INT AUTO_INCREMENT PRIMARY KEY, company_id INTEGER NOT NULL, name VARCHAR(191) NOT NULL, description TEXT NOT NULL, hs_code VARCHAR(191) NOT NULL, tariff VARCHAR(191), industry VARCHAR(191), unit VARCHAR(191) NOT NULL, supply_capacity DECIMAL(20,4), exportable VARCHAR(191), standards TEXT, UNIQUE(company_id,name,hs_code), FOREIGN KEY(company_id) REFERENCES companies(id)) CHARACTER SET utf8mb4;
CREATE TABLE IF NOT EXISTS sources(id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(191) NOT NULL, received VARCHAR(191) NOT NULL, stat_year INTEGER NOT NULL, calendar VARCHAR(191) NOT NULL, confidence VARCHAR(191) NOT NULL, approval VARCHAR(191) NOT NULL, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) CHARACTER SET utf8mb4;
CREATE TABLE IF NOT EXISTS production(id INT AUTO_INCREMENT PRIMARY KEY, product_id INTEGER NOT NULL, year INTEGER NOT NULL, nominal DECIMAL(20,4) NOT NULL CHECK(nominal>0), actual DECIMAL(20,4) NOT NULL CHECK(actual>=0), export_allocatable DECIMAL(20,4) NOT NULL, idle_reason TEXT, source_id INTEGER, utilization DECIMAL(20,4) GENERATED ALWAYS AS (actual*100.0/nominal) STORED, idle DECIMAL(20,4) GENERATED ALWAYS AS (nominal-actual) STORED, UNIQUE(product_id,year), FOREIGN KEY(product_id) REFERENCES products(id), FOREIGN KEY(source_id) REFERENCES sources(id)) CHARACTER SET utf8mb4;
CREATE TABLE IF NOT EXISTS exports(id INT AUTO_INCREMENT PRIMARY KEY, product_id INTEGER NOT NULL, year INTEGER NOT NULL, country VARCHAR(191) NOT NULL, volume DECIMAL(20,4) NOT NULL, usd DECIMAL(20,4) NOT NULL, shipments INTEGER, layer VARCHAR(191) NOT NULL, source_id INTEGER, UNIQUE(product_id,year,country,layer), FOREIGN KEY(product_id) REFERENCES products(id), FOREIGN KEY(source_id) REFERENCES sources(id)) CHARACTER SET utf8mb4;
CREATE TABLE IF NOT EXISTS imports(id INT AUTO_INCREMENT PRIMARY KEY, company_id INTEGER NOT NULL, year INTEGER NOT NULL, goods VARCHAR(191) NOT NULL, hs_code VARCHAR(191) NOT NULL, kind VARCHAR(191) NOT NULL, country VARCHAR(191) NOT NULL, volume DECIMAL(20,4) NOT NULL, unit VARCHAR(191) NOT NULL, usd DECIMAL(20,4) NOT NULL, source_id INTEGER, UNIQUE(company_id,year,hs_code,country), FOREIGN KEY(company_id) REFERENCES companies(id), FOREIGN KEY(source_id) REFERENCES sources(id)) CHARACTER SET utf8mb4;
CREATE TABLE IF NOT EXISTS workforce(company_id INTEGER, year INTEGER, headcount INTEGER, laid_off INTEGER, reason VARCHAR(191), PRIMARY KEY(company_id,year), FOREIGN KEY(company_id) REFERENCES companies(id)) CHARACTER SET utf8mb4;
CREATE TABLE IF NOT EXISTS assets(id INT AUTO_INCREMENT PRIMARY KEY, company_id INTEGER NOT NULL, kind VARCHAR(191) NOT NULL, data TEXT NOT NULL, FOREIGN KEY(company_id) REFERENCES companies(id)) CHARACTER SET utf8mb4;
CREATE TABLE IF NOT EXISTS stopped_markets(id INT AUTO_INCREMENT PRIMARY KEY, product_id INTEGER NOT NULL, country VARCHAR(191) NOT NULL, reasons TEXT NOT NULL, note TEXT, UNIQUE(product_id,country), FOREIGN KEY(product_id) REFERENCES products(id)) CHARACTER SET utf8mb4;
CREATE TABLE IF NOT EXISTS problems(id INT AUTO_INCREMENT PRIMARY KEY, company_id INTEGER NOT NULL, title VARCHAR(191) NOT NULL, description TEXT NOT NULL, started VARCHAR(191) NOT NULL, severity INTEGER NOT NULL, urgency INTEGER NOT NULL, main_agency VARCHAR(191) NOT NULL, partner_agencies TEXT, nature VARCHAR(191) NOT NULL, product_ids TEXT, countries TEXT, status VARCHAR(191) NOT NULL DEFAULT 'شروع نشده', referred_at VARCHAR(191), answered_at VARCHAR(191), final_result TEXT, FOREIGN KEY(company_id) REFERENCES companies(id)) CHARACTER SET utf8mb4;
CREATE TABLE IF NOT EXISTS solutions(id INT AUTO_INCREMENT PRIMARY KEY, company_id INTEGER NOT NULL, problem_id INTEGER, kind VARCHAR(191) NOT NULL, text TEXT NOT NULL, data TEXT, FOREIGN KEY(company_id) REFERENCES companies(id), FOREIGN KEY(problem_id) REFERENCES problems(id)) CHARACTER SET utf8mb4;
CREATE TABLE IF NOT EXISTS followups(id INT AUTO_INCREMENT PRIMARY KEY, problem_id INTEGER NOT NULL, date VARCHAR(191) NOT NULL, status VARCHAR(191) NOT NULL, note TEXT, FOREIGN KEY(problem_id) REFERENCES problems(id)) CHARACTER SET utf8mb4;
CREATE TABLE IF NOT EXISTS attachments(id INT AUTO_INCREMENT PRIMARY KEY, entity VARCHAR(191) NOT NULL, entity_id INTEGER NOT NULL, file_name VARCHAR(191) NOT NULL, path VARCHAR(191) NOT NULL) CHARACTER SET utf8mb4;
CREATE TABLE IF NOT EXISTS audit_log(id INT AUTO_INCREMENT PRIMARY KEY, company_id INTEGER, user_id VARCHAR(191) NOT NULL, action VARCHAR(191) NOT NULL, data TEXT, at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) CHARACTER SET utf8mb4;
CREATE TABLE IF NOT EXISTS export_plans(
 id INT AUTO_INCREMENT PRIMARY KEY,
 company_id INT NOT NULL,
 period VARCHAR(20) NOT NULL DEFAULT 'legacy',
 proposal TEXT,
 potential_products TEXT,
 target_markets TEXT,
 entry_barriers TEXT,
 capacity_actions TEXT,
 finance_needs TEXT,
 infra_needs TEXT,
 gov_support TEXT,
 expected_growth VARCHAR(100),
 priority VARCHAR(20),
 expert_note TEXT,
 war_actions TEXT,
 war_products TEXT,
 war_markets TEXT,
 war_disruptions TEXT,
 war_logistics TEXT,
 war_supply_actions TEXT,
 war_finance_needs TEXT,
 war_support TEXT,
 war_expected_exports VARCHAR(100),
 war_priority VARCHAR(20),
 war_timeline VARCHAR(30),
 war_expert_note TEXT,
 postwar_proposal TEXT,
 postwar_products TEXT,
 postwar_target_markets TEXT,
 postwar_market_requirements TEXT,
 postwar_capacity_actions TEXT,
 postwar_distribution TEXT,
 postwar_finance_needs TEXT,
 postwar_infra_needs TEXT,
 postwar_gov_support TEXT,
 postwar_expected_growth VARCHAR(100),
 postwar_priority VARCHAR(20),
 postwar_timeline VARCHAR(30),
 postwar_expert_note TEXT,
 FOREIGN KEY(company_id) REFERENCES companies(id)
) CHARACTER SET utf8mb4;
