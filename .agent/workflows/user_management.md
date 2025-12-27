---
description: User Access and Role Management Workflow
---

# User Access & Role Management

This workflow describes how to provide and manage access for different user roles (Pharmacist vs Admin/Owner).

## Roles & Permissions

| Feature | Admin / Owner | Pharmacist |
| :--- | :--- | :--- |
| **Dashboard** | Full View (Sales/Stock) | Restricted View (Daily Sales) |
| **Billing** | Full Access | Full Access |
| **Invoices** | View All, Refund, Print | View, Print (No Refund/Delete) |
| **Inventory** | Create, Edit, Delete, Adjust Stock | View, Stock Adjustment (Limited) |
| **Products** | Create, Edit, Delete | View Only |
| **Purchase Orders** | Create, Receive, Approve | No Access (or View Only) |
| **User Mgmt** | Create/Delete Users | No Access |

## Workflow: Providing Access

### 1. New Pharmacist Onboarding
To provide access to a new Pharmacist:
1.  **Admin** logs in.
2.  Navigate to **User Management** (To be implemented) or Database.
3.  Create new user with role `pharmacist`.
4.  Share credentials `username` / `password` with the staff.

### 2. Role Enforcement
The application enforces access via:
*   **Login Check**: Verifies credentials and retrieves role.
*   **Route Protection**: Prevents `pharmacist` from accessing `/purchase-orders` or `/settings`.
*   **UI hiding**: Hides "Delete" buttons or "Purchase Order" links for non-admins.

## Technical Implementation (Current)
*   **Database**: `users` table has `role` column ('admin', 'pharmacist').
*   **Default Admin**: `admin` / `admin123`.
*   **Adding Users**: Currently requires SQL Access. 
    ```sql
    INSERT INTO users (username, password_hash, role) VALUES ('john_doe', 'secret', 'pharmacist');
    ```
