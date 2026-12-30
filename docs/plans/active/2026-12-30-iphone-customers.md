# iPhone staff Customers tab (read only)

Status: Active (design approved by the owner on 30 December 2026)
Base: `main` at `2c00441`
Owners: `ios/SmarterDog/StaffDirectory*.swift`, `ios/SmarterDog/SupabaseStaffDirectoryClient.swift`, `ios/AuthCoreTests/StaffDirectoryTests.swift`, the tab list in `StaffRootView.swift`
Related plan: [iPhone staff diary](2026-12-15-iphone-staff-diary.md) (tab direction: Today, Diary, Customers, Inbox, More)

## Goal

Staff look up a dog or its owner on the phone without opening the website.

## Approaches

1. **Native screens over the website's two directory searches** (chosen). No database
   change, same matches as the website, one page of 50 at a time.
2. Download every record and search on the phone. Rejected: far more personal data on the device.
3. Show the website inside the app. Rejected: separate sign-in and desk-sized screens.

## Scope

- A **Customers** tab with one search box and a Dogs / Customers switch.
- Dog: breed, size, warnings (Pregnant first, as Today), grooming notes, owner.
- Customer: name, phone with Call and Text (opens Apple's apps), their dogs.
- Wide screens: list left, details right. One column: details in a sheet.
- A failed read says so. It never reads as "no results".

Not in scope: editing, booking history, email, address, customer notes, messaging.

## Data

Calls `search_dogs_directory` and `search_humans_directory` (both `security invoker`, so
row-level security applies) and reads `dogs` for one owner. Nothing is written or saved to disk.

## Steps

1. Models, list state and tests (`StaffDirectory.swift`).
2. Supabase client, screens, tab, Debug sample data, Xcode project entries.
3. API contract, iOS README.
4. Swift package tests, contract test, simulator check with made-up data.
