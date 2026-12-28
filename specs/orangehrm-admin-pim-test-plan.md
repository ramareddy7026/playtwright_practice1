# OrangeHRM Admin User Management and PIM Employee Management Test Plan

## Application Overview

Scope: OrangeHRM OS 5.9.1 browser workflows for Admin > User Management and PIM > Employee List/Add Employee, including user roles Admin and ESS (employee self-service). Exploration used the publicly displayed demo Admin login; no application records were created, edited, or deleted. The workspace has tests/seed.spec.ts, but it contains only an empty placeholder test; there are no reusable fixtures or OrangeHRM test setup. The current demo is shared and already contains records, so do not treat it as an empty database or assert fixed record counts. Assume a fresh isolated test-data namespace per scenario: generate unique employee names/IDs and usernames, create only records owned by that scenario, and never edit/delete seeded or other users' data. For user creation, provision an employee first and associate its ESS/Admin user account. Store credentials in the test runner's protected configuration, not in source or plan output. Clean up only scenario-owned users and employees, in finally/teardown; delete linked system users before employees. Confirm the record is gone after cleanup. Baseline setup: reachable OrangeHRM instance, usable Admin credentials, and ability to create/delete test data; for ESS access tests, a working ESS account associated with a scenario-owned employee. Each scenario is independently runnable and creates its own prerequisites. Run destructive CRUD and role/login scenarios serially against the shared demo, or use a dedicated isolated instance/database per worker; parallel runs can race on shared records, duplicate names, pagination/counts, status changes, and account/employee links. Search/count assertions must target unique identifying fields and not global counts. No test code is requested in this plan.

## Test Scenarios

### 1. Admin — System User Management

**Seed:** `tests/seed.spec.ts (empty placeholder; no fixtures available)`

#### 1.1. Admin authenticates and can reach System Users

**File:** `specs/orangehrm-admin-pim-test-plan.md`

**Steps:**
  1. Precondition: start from a signed-out browser session. Sign in with the environment-provided Admin account.
    - expect: Login succeeds and the Dashboard is shown.
  2. Open Admin from the side navigation, then open User Management/System Users.
    - expect: The System Users page is displayed with search controls, Add, and a user table.
    - expect: Admin can access the module and its user-management actions.
  3. Sign out, then attempt sign-in with an incorrect password for the Admin username.
    - expect: Authentication is rejected with a visible error; no authenticated dashboard or protected Admin page is accessible.

#### 1.2. Search and reset System Users by username, role, employee, and status

**File:** `specs/orangehrm-admin-pim-test-plan.md`

**Steps:**
  1. Precondition: sign in as Admin. Use a unique user created by this scenario or a known seeded record only for read-only search. Open Admin > User Management.
    - expect: Search filters for Username, User Role, Employee Name, and Status are available.
  2. Search for an exact unique username; then search using a role/status combination that matches the same account.
    - expect: The matching account appears with expected username, role, employee name, and status; unrelated accounts are excluded.
  3. Search for a distinctive nonexistent username.
    - expect: No matching records are shown and the empty-result state is clear; no unrelated record is changed.
  4. Choose Reset after applying filters.
    - expect: All filters clear and the default list is restored; no fixed record count is assumed.

#### 1.3. Create an enabled ESS user for a scenario-owned employee

**File:** `specs/orangehrm-admin-pim-test-plan.md`

**Steps:**
  1. Precondition: sign in as Admin. Create a unique employee in PIM for this scenario, then open Admin > User Management > Add.
    - expect: The Add User form is displayed. The role options include Admin and ESS; required fields are marked.
  2. Choose ESS, select the newly created employee from Employee Name autocomplete, choose Enabled, enter a unique username, and enter a compliant password and matching confirmation.
    - expect: The selected role, employee, status, username, and matching passwords are accepted without validation errors.
  3. Save the user, then search for the exact username.
    - expect: A success confirmation is shown and exactly the scenario-owned account appears with ESS role, Enabled status, and the linked employee.
  4. Sign out and authenticate with the newly created ESS credentials in a separate browser context.
    - expect: The ESS account can sign in and the authenticated employee identity corresponds to the linked employee.
  5. Clean up the scenario-owned ESS account, then its employee; verify each is absent.
    - expect: Only records created by this scenario are removed; seeded records remain unchanged.

#### 1.4. Reject incomplete, mismatched, and duplicate Admin user submissions

**File:** `specs/orangehrm-admin-pim-test-plan.md`

**Steps:**
  1. Precondition: sign in as Admin and open Add User. Submit the form with all fields blank.
    - expect: Required-field validation is shown for User Role, Employee Name, Status, Username, Password, and Confirm Password; no user is created.
  2. Enter all required values except one at a time (role, employee, status, username, password, confirmation), submitting each isolated attempt.
    - expect: The missing field is identified; the form is not saved and no partial account is created.
  3. Enter a valid unique username and other required values, but use different password and confirmation values.
    - expect: A password mismatch validation is shown; the account is not created.
  4. Submit a valid-shaped form using an already-existing username that the scenario has confirmed by exact search.
    - expect: The duplicate username is rejected with a visible validation message; the existing account remains unchanged and no second account is added.
  5. Cancel or reset the form and search for the unique usernames used in rejected attempts.
    - expect: Rejected attempts have no persisted user records.

#### 1.5. Edit a scenario-owned user and verify status and role changes persist

**File:** `specs/orangehrm-admin-pim-test-plan.md`

**Steps:**
  1. Precondition: create a scenario-owned employee and linked ESS user, then search for the exact username as Admin and open its edit action.
    - expect: The edit form loads the selected account's current username, role, employee, and status.
  2. Change the status (Enabled to Disabled or vice versa) and, where allowed, change the role between ESS and Admin; save.
    - expect: The update succeeds with a confirmation and the edited values are displayed.
  3. Search for the same exact username again and reopen it.
    - expect: The changed role/status persist and the account remains linked to the intended employee.
  4. If status was changed to Disabled, attempt login as that user, then restore status for cleanup if necessary.
    - expect: Disabled credentials are rejected; restoring Enabled permits login where applicable. No unrelated account is affected.
  5. Delete the scenario-owned user, then delete its employee; verify both are absent.
    - expect: Cleanup removes only the scenario-owned records.

#### 1.6. Cancel and confirm deletion of a scenario-owned system user

**File:** `specs/orangehrm-admin-pim-test-plan.md`

**Steps:**
  1. Precondition: create a unique employee and linked test user. Search by exact username and invoke that row's delete action.
    - expect: A confirmation dialog/prompt identifies the selected user or asks for confirmation.
  2. Cancel the first deletion attempt and search again.
    - expect: The account remains present and unchanged.
  3. Invoke delete again and confirm; search again by the exact username.
    - expect: A success confirmation is shown and the deleted user no longer appears.
  4. Remove the scenario-owned employee and verify its record is gone.
    - expect: The linked employee is removed only after its system user is deleted; no unrelated row is deleted.

### 2. PIM — Employee Management

**Seed:** `tests/seed.spec.ts (empty placeholder; no fixtures available)`

#### 2.1. Search and reset employees using exact and partial criteria

**File:** `specs/orangehrm-admin-pim-test-plan.md`

**Steps:**
  1. Precondition: sign in as Admin and create one uniquely identifiable employee for this scenario. Open PIM > Employee List.
    - expect: Employee Information search filters are available for Employee Name, Employee Id, Employment Status, Include, Supervisor Name, Job Title, and Sub Unit.
  2. Search by the unique Employee Id, then by the unique employee name.
    - expect: The scenario-owned employee appears for each matching search with the expected name and ID.
  3. Search using a nonexistent Employee Id or name.
    - expect: No matching employee is shown and no existing employee is altered.
  4. Reset the filters.
    - expect: Search controls clear and the normal employee list returns; no fixed global count is asserted.
  5. Delete the scenario-owned employee and verify an exact search no longer finds it.
    - expect: Only the employee created by this scenario is removed.

#### 2.2. Add an employee with valid required details and verify persistence

**File:** `specs/orangehrm-admin-pim-test-plan.md`

**Steps:**
  1. Precondition: sign in as Admin and open PIM > Add Employee.
    - expect: The Add Employee form is shown with First Name and Last Name required; Employee Id is populated by default, and Create Login Details is optional.
  2. Enter a unique first and last name, retain or set an unused Employee Id, and leave optional details unset.
    - expect: The form accepts valid employee details and no validation errors are shown.
  3. Save, then search the employee list by exact Employee Id and name.
    - expect: A success confirmation/profile is displayed and the same employee is returned with matching name and ID.
  4. Clean up the scenario-owned employee and search again.
    - expect: The employee is no longer present; no other employee is affected.

#### 2.3. Reject missing required employee fields and duplicate identifiers

**File:** `specs/orangehrm-admin-pim-test-plan.md`

**Steps:**
  1. Precondition: sign in as Admin and open Add Employee. Submit the blank form.
    - expect: Required validation is displayed for First Name and Last Name; no employee is created.
  2. Submit separate attempts with First Name missing and with Last Name missing; keep the other required field valid.
    - expect: Each missing field is identified and no incomplete employee record is saved.
  3. Submit a new employee using an Employee Id already assigned to a different employee, if the UI permits editing the default ID.
    - expect: The duplicate ID is rejected or the form remains unsaved with a clear validation response; the existing employee remains unchanged.
  4. Search for the attempted unique name after each rejection.
    - expect: No employee from a rejected submission is persisted.

#### 2.4. Edit a scenario-owned employee and verify saved fields

**File:** `specs/orangehrm-admin-pim-test-plan.md`

**Steps:**
  1. Precondition: create a scenario-owned employee with unique name and ID. Find it in PIM > Employee List and open its edit action.
    - expect: The selected employee's personal details form opens with the correct identity.
  2. Update a non-identity field that the form permits (for example, middle name) and save.
    - expect: The update is accepted and a success confirmation is displayed.
  3. Reopen the same employee profile and inspect the changed value; then search by the unchanged unique Employee Id.
    - expect: The edited value persists and the employee remains uniquely identifiable by the same ID.
  4. Delete the scenario-owned employee after verification.
    - expect: The employee is removed and exact search no longer returns it.

#### 2.5. Cancel and confirm deletion of a scenario-owned employee

**File:** `specs/orangehrm-admin-pim-test-plan.md`

**Steps:**
  1. Precondition: create a unique employee and search by exact ID. Invoke that employee row's delete action.
    - expect: A confirmation dialog/prompt is presented for the selected employee.
  2. Cancel and search again by exact ID.
    - expect: The employee remains present with its original values.
  3. Invoke delete again, confirm, and search by exact ID.
    - expect: A success confirmation is shown and the employee no longer appears.
  4. Verify any linked scenario-owned system user was deleted first or is also cleaned up according to application rules.
    - expect: No orphaned scenario-owned account remains; no seeded data is removed.

### 3. Roles and access boundaries

**Seed:** `tests/seed.spec.ts (empty placeholder; no fixtures available)`

#### 3.1. Verify ESS employee access is limited to self-service

**File:** `specs/orangehrm-admin-pim-test-plan.md`

**Steps:**
  1. Precondition: sign in as Admin, create a unique employee, and create an enabled ESS account linked to that employee. Open a separate browser context and sign in as ESS.
    - expect: ESS authentication succeeds and the user is associated with the intended employee.
  2. Inspect the ESS side navigation and open My Info.
    - expect: The employee can reach permitted self-service information for their own profile.
  3. Attempt to open Admin > User Management and PIM Employee List through direct module URLs, then attempt to access another employee profile if a route is available.
    - expect: Administrative user management and access to other employees are denied or unavailable; no protected data or mutation action is exposed.
  4. Sign back in as Admin and verify the linked test user and employee still exist and are unchanged.
    - expect: Access denial did not modify the account or employee.
  5. Delete the scenario-owned ESS user and employee, then verify both are absent.
    - expect: Cleanup removes only this scenario's records.
