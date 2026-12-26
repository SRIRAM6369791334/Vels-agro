INSERT INTO permissions (code,module,description) VALUES
('partners.read','partners','View partners and referrals'),
('partners.create','partners','Onboard partners'),
('partners.update','partners','Edit and deactivate partners'),
('partners.approve','partners','Approve and reject partners'),
('commission.read','commission','View referral commissions'),
('commission.update','commission','Change referral rates'),
('commission.approve','commission','Record completed payouts')
ON DUPLICATE KEY UPDATE description=VALUES(description);
