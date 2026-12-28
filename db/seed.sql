INSERT INTO categories (name) VALUES
  ('electronics'),
  ('documents'),
  ('accessories'),
  ('clothing'),
  ('keys'),
  ('other');

-- category_id: 1 electronics, 2 documents, 3 accessories, 4 clothing, 5 keys, 6 other
INSERT INTO items (title, category_id, found_at, date_found, claimed) VALUES
  ('Black Lenovo ThinkPad charger (65W)', 1, 'Library 2nd Floor', '2025-11-18', FALSE),
  ('Student ID card - Faculty of Computer Science', 2, 'Main Entrance Security Desk', '2025-11-20', TRUE),
  ('Silver Casio wristwatch with metal strap', 3, 'Sports Complex Locker Room', '2025-11-22', FALSE),
  ('Navy blue university hoodie, size M', 4, 'Block C1 Canteen', '2025-11-25', FALSE),
  ('Keyring with 3 keys and a red Toyota fob', 5, 'Parking Lot B', '2025-11-27', TRUE),
  ('Apple AirPods Pro in white charging case', 1, 'Lecture Hall 305', '2025-12-01', FALSE),
  ('Calculus II lecture notebook (green cover)', 2, 'Reading Room, Library 1st Floor', '2025-12-02', FALSE),
  ('Prescription glasses in a brown leather case', 3, 'Block C2 Computer Lab 214', '2025-12-04', FALSE),
  ('Grey knitted scarf', 4, 'Bus Stop near Dormitory 2', '2025-12-06', TRUE),
  ('Dorm room key with blue tag "D3-412"', 5, 'Student Center Coworking Area', '2025-12-08', FALSE),
  ('Blue Samsung Galaxy phone with cracked screen protector', 1, 'Block C3 Room 301', '2025-11-10', TRUE),
  ('Passport of a foreign exchange student', 2, 'International Office Reception', '2025-11-12', TRUE),
  ('Black North Face backpack with laptop sleeve', 3, 'Library 1st Floor Lockers', '2025-11-14', FALSE),
  ('Single car key with a silver Hyundai logo', 5, 'Parking Lot A', '2025-11-16', FALSE),
  ('Red wool beanie with white stripes', 4, 'Sports Complex Entrance', '2025-11-21', FALSE),
  ('Logitech wireless mouse (grey)', 1, 'Block C1 Computer Lab 108', '2025-11-24', FALSE),
  ('Stainless steel water bottle with university sticker', 6, 'Lecture Hall 102', '2025-11-26', FALSE),
  ('Signed internship agreement in a clear folder', 2, 'Career Center Waiting Area', '2025-11-29', TRUE),
  ('Gold ring with a small blue stone', 3, 'Women''s Restroom, Block C2 2nd Floor', '2025-12-03', TRUE),
  ('Black leather gloves, men''s size L', 4, 'Bus Stop near Main Gate', '2025-12-05', FALSE),
  ('Scientific calculator Casio fx-991EX', 1, 'Exam Hall 1', '2025-12-09', FALSE),
  ('Set of two mailbox keys on a green lanyard', 5, 'Dormitory 1 Lobby', '2025-12-10', FALSE),
  ('Paperback copy of "Clean Code" with handwritten notes', 6, 'Library 3rd Floor Study Zone', '2025-12-11', FALSE),
  ('Black umbrella with a wooden handle', 3, 'Block C1 Canteen', '2025-12-14', FALSE);
