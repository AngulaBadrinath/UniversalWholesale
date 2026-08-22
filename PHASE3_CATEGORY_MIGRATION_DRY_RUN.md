# Universal Wholesale — Phase 3 Category Migration Dry Run Report

**Date**: August 23, 2026  
**Status**: DRY RUN COMPLETED (READ-ONLY)  
**Safety Notice**: **NO DATABASE WRITES WERE PERFORMED DURING DRY RUN.**

---

## 1. Executive Summary

A comprehensive, non-destructive, read-only inspection and dry run was executed against the database to evaluate existing category records and determine exact product reclassifications for the 13 canonical global categories.

### Key Metrics
- **Total Existing Categories in MongoDB**: 18
- **Total Existing Products in MongoDB**: 122
- **Target Canonical Global Categories**: 13
- **Orphan Category References**: 0 (0%)
- **High-Confidence Reassignments**: 95 (77.9%)
- **Ambiguous / Unmatched Assigned to Other Products**: 27 (22.1%)

---

## 2. Existing Category Inventory (Before Migration)

| # | Existing Category Name | Slug | Active Status | Sort Order | MongoDB `_id` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Fruits | `fruits` | Active | 1 | `6a820c12afd76508db94501f` |
| 2 | Vegetables | `vegetables` | Active | 2 | `6a820c12afd76508db945020` |
| 3 | Dairy & Breakfast | `dairy-breakfast` | Active | 3 | `6a820c12afd76508db945021` |
| 4 | Snacks & Munchies | `snacks-munchies` | Active | 4 | `6a820c12afd76508db945022` |
| 5 | Cold Drinks & Juices | `cold-drinks-juices` | Active | 5 | `6a820c12afd76508db945023` |
| 6 | Bakery | `bakery` | Active | 6 | `6a820c12afd76508db945024` |
| 7 | Instant Food | `instant-food` | Active | 7 | `6a820c12afd76508db945025` |
| 8 | Tea & Coffee | `tea-coffee` | Active | 8 | `6a820c12afd76508db945026` |
| 9 | Rice & Pulses | `rice-pulses` | Active | 9 | `6a820c12afd76508db945027` |
| 10 | Spices | `spices` | Active | 10 | `6a820c12afd76508db945028` |
| 11 | Frozen Foods | `frozen-foods` | Active | 11 | `6a820c12afd76508db945029` |
| 12 | Cleaning | `cleaning` | Active | 12 | `6a820c12afd76508db94502a` |
| 13 | Personal Care | `personal-care` | Active | 13 | `6a820c12afd76508db94502b` |
| 14 | Baby Care | `baby-care` | Active | 14 | `6a820c12afd76508db94502c` |
| 15 | Pet Care | `pet-care` | Active | 15 | `6a820c12afd76508db94502d` |
| 16 | Beverage | `beverages` | Inactive | 0 | `6a89f326ac9d79ac3e2bc489` |
| 17 | Automobiles | `automobiles` | Active | 0 | `6a89f82dac9d79ac3e2bc542` |
| 18 | Electronicals | `electronicals` | Inactive | 0 | `6a89f850ac9d79ac3e2bc549` |

---

## 3. Canonical Global Category Taxonomy Breakdown (Target)

| # | Canonical Category Name | Stable Slug | Sort Order | Proposed Products Count | Sample Products |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Soft Drinks** | `soft-drinks` | 1 | 16 | Coca-Cola, Pepsi, Sprite, Real Orange Juice, Tropicana Mixed Fruit, Red Label Tea, Nescafe |
| 2 | **Produce, Meat & Dairy** | `produce-meat-dairy` | 2 | 37 | Banana Robusta, Apple Shimla, Tomato, Potato, Onion, Amul Taaza Milk, Amul Butter, Paneer |
| 3 | **Candy, Cookies, Cakes & Chips** | `candy-cookies-cakes-chips` | 3 | 22 | Lay's Magic Masala, Kurkure, Oreo Original, Haldiram Bhujia, Parle-G, Dark Fantasy, French Fries |
| 4 | **Restaurant & Single-Use Supplies** | `restaurant-single-use-supplies` | 4 | 0 | *(New taxonomy category ready for catalog addition)* |
| 5 | **Electronics** | `electronics` | 5 | 0 | *(New taxonomy category ready for catalog addition)* |
| 6 | **Pharmacy & Healthcare** | `pharmacy-healthcare` | 6 | 2 | Colgate MaxFresh, Dettol Antiseptic |
| 7 | **Tobacco, Rolling Papers & Accessories** | `tobacco-rolling-papers-accessories` | 7 | 0 | *(New taxonomy category ready for catalog addition)* |
| 8 | **Fashion & Beauty** | `fashion-beauty` | 8 | 11 | Dove Shampoo, Lifebuoy Soap, Dove Soap, Nivea Body Lotion, Gillette Razor, Vaseline |
| 9 | **Household Essentials** | `household-essentials` | 9 | 7 | Surf Excel Detergent, Vim Dishwash Bar, Harpic Toilet Cleaner, Lizol Floor Cleaner, Colin Glass Cleaner |
| 10 | **Special Items** | `special-items` | 10 | 0 | *(New taxonomy category ready for catalog addition)* |
| 11 | **Toys & Games** | `toys-games` | 11 | 0 | *(New taxonomy category ready for catalog addition)* |
| 12 | **Automotive** | `automotive` | 12 | 0 | *(New taxonomy category ready for catalog addition)* |
| 13 | **Other Products** | `other-products` | 13 | 27 | Rice & Pulses (Basmati Rice, Dals, Besan), Spices (MDH Turmeric, Garam Masala), Baby Care, Pet Care |

---

## 4. Ambiguous & Unmatched Products Assigned to "Other Products"

The following 27 products do not have an unambiguous single canonical match in categories 1–12 and are deterministically routed to **Other Products**:

1. `[RIC-BAS-001]` India Gate Basmati Rice *(Rice & Pulses)*
2. `[RIC-TOO-002]` Tata Sampann Toor Dal *(Rice & Pulses)*
3. `[RIC-MOO-003]` Tata Sampann Moong Dal *(Rice & Pulses)*
4. `[RIC-CHA-004]` Tata Sampann Chana Dal *(Rice & Pulses)*
5. `[RIC-SON-005]` Fortune Sonamasoori Rice *(Rice & Pulses)*
6. `[RIC-RAJ-006]` Tata Sampann Rajma *(Rice & Pulses)*
7. `[RIC-CHO-007]` Tata Sampann Chole *(Rice & Pulses)*
8. `[RIC-BES-008]` Fortune Besan *(Rice & Pulses)*
9. `[SPC-TUR-001]` MDH Turmeric Powder *(Spices)*
10. `[SPC-CHI-002]` MDH Red Chilli Powder *(Spices)*
11. `[SPC-GAR-003]` MDH Garam Masala *(Spices)*
12. `[SPC-CUM-004]` MDH Cumin Powder *(Spices)*
13. `[SPC-COR-005]` MDH Coriander Powder *(Spices)*
14. `[SPC-SAL-006]` Tata Salt *(Spices)*
15. `[SPC-KIT-007]` MDH Kitchen King *(Spices)*
16. `[SPC-CHA-008]` MDH Chaat Masala *(Spices)*
17. `[BAB-PAM-001]` Pampers Diapers *(Baby Care)*
18. `[BAB-JOH-002]` Johnson's Baby Powder *(Baby Care)*
19. `[BAB-CER-005]` Cerelac Wheat *(Baby Care)*
20. `[BAB-MAM-007]` MamyPoko Diapers *(Baby Care)*
21. `[PET-PED-001]` Pedigree Adult Dog Food *(Pet Care)*
22. `[PET-WHI-002]` Whiskas Cat Food *(Pet Care)*
23. `[PET-PED-003]` Pedigree Puppy Food *(Pet Care)*
24. `[PET-WHI-004]` Whiskas Cat Treats *(Pet Care)*
25. `[PET-PED-005]` Pedigree Dog Treats *(Pet Care)*
26. `[PET-GRO-006]` Pet Grooming Brush *(Pet Care)*
27. `[PET-BOW-008]` Pet Food Bowl *(Pet Care)*

---

## 5. Migration Execution Strategy & Safety

1. **Category Normalization**:
   - Upsert the 13 canonical global categories with unique slugs, names, sort orders (1–13), and `isGlobal: true`.
   - Maintain Cloudinary `iconUrl` and deterministic SVG/emoji fallbacks.
2. **Product Reclassification**:
   - Update `product.category` ObjectId references to point to the canonical Category document matching the product's classification.
   - Idempotent execution: Only updates products whose category reference differs from target canonical category ID.
3. **Rollback Safety**:
   - Full mapping table of every product ID, previous category ID, and new category ID is persisted in the migration log report.
4. **Zero Side-Effects**:
   - Does not modify product prices, stock, images, SKU, names, descriptions, or order history.

**NO DATABASE WRITES WERE PERFORMED DURING DRY RUN.**
