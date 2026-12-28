CREATE TABLE IF NOT EXISTS industries(id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(150) NOT NULL UNIQUE) CHARACTER SET utf8mb4;
INSERT IGNORE INTO industries(name) SELECT DISTINCT industry FROM companies WHERE NOT JSON_VALID(industry);
UPDATE companies SET industry=JSON_ARRAY(industry) WHERE NOT JSON_VALID(industry);
ALTER TABLE companies MODIFY industry TEXT NOT NULL, MODIFY ceo VARCHAR(191) NULL, MODIFY contact VARCHAR(191) NULL, MODIFY status VARCHAR(191) NOT NULL DEFAULT 'فعال';
ALTER TABLE products MODIFY description TEXT NULL;
ALTER TABLE production ADD supply_capacity DECIMAL(20,4) NULL;
UPDATE production t JOIN products p ON p.id=t.product_id SET t.supply_capacity=p.supply_capacity;
ALTER TABLE problems ADD still_exists VARCHAR(20), ADD export_will_grow VARCHAR(20), ADD export_growth VARCHAR(100), ADD improvement TEXT, ADD consequences TEXT, ADD after_war VARCHAR(20), ADD proposed_actions TEXT;
CREATE TABLE IF NOT EXISTS export_plans(id INT AUTO_INCREMENT PRIMARY KEY, company_id INT NOT NULL, proposal TEXT NOT NULL, potential_products TEXT, target_markets TEXT, entry_barriers TEXT, capacity_actions TEXT, finance_needs TEXT, infra_needs TEXT, gov_support TEXT, expected_growth VARCHAR(100), priority VARCHAR(20), expert_note TEXT, FOREIGN KEY(company_id) REFERENCES companies(id)) CHARACTER SET utf8mb4;
