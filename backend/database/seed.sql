INSERT INTO users (id, name, email, password_hash, role) VALUES
  (1, 'Customer One', 'customer@example.com', 'prototype-password', 'customer'),
  (2, 'Admin User', 'admin@bookstore.com', 'prototype-password', 'admin');

INSERT INTO books (id, title, author, category, isbn, price, stock) VALUES
  (101, 'Fikir Eske Mekabir', 'Haddis Alemayehu', 'Ethiopian Literature', '978-100000001', 950, 12),
  (102, 'Oromay', 'Baalu Girma', 'Ethiopian Literature', '978-100000002', 780, 6),
  (103, 'Haddis', 'Baalu Girma', 'Ethiopian Literature', '978-100000003', 720, 8),
  (104, 'The Shadow King', 'Maaza Mengiste', 'Historical Fiction', '978-100000004', 1450, 10),
  (105, 'Beneath the Lion''s Gaze', 'Maaza Mengiste', 'Historical Fiction', '978-100000005', 1380, 5),
  (106, 'All Our Names', 'Dinaw Mengestu', 'Fiction', '978-100000006', 1250, 9);
