-- Q14: create store_manager and give him SELECT, INSERT, UPDATE on all tables
CREATE USER IF NOT EXISTS 'store_manager'@'localhost' IDENTIFIED BY 'Manager@123';
GRANT SELECT, INSERT, UPDATE ON retail_store.* TO 'store_manager'@'localhost';

-- Q15: take UPDATE back from store_manager
REVOKE UPDATE ON retail_store.* FROM 'store_manager'@'localhost';

-- Q16: give DELETE only on Sales table
GRANT DELETE ON retail_store.Sales TO 'store_manager'@'localhost';

FLUSH PRIVILEGES;

-- to check
SHOW GRANTS FOR 'store_manager'@'localhost';
