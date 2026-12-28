@orangehrm @admin @system-users
Feature: OrangeHRM Admin system user management
  As an administrator
  I want to search, create, edit, and remove system users
  So that application access is managed safely

  Background:
    Given I am signed in as an administrator
    And I am on the Admin System Users page

  Scenario: Search by exact username and reset filters
    Given a scenario-owned user exists
    When I search for the exact username
    Then only that user should be displayed
    When I reset the search filters
    Then the default user list should be restored

  Scenario: Create an enabled ESS user for a scenario-owned employee
    Given a scenario-owned employee exists
    When I create an enabled ESS user linked to that employee
    Then the user should be saved with the ESS role and enabled status
    And the same employee should be linked to the user

  Scenario: Reject incomplete and duplicate user submissions
    When I submit an incomplete Add User form
    Then required-field errors should be displayed
    And no user should be created
    When I submit a valid form with an existing username
    Then a duplicate-username error should be displayed
    And the existing user should remain unchanged

  Scenario: Edit a scenario-owned user status
    Given a scenario-owned enabled user exists
    When I disable that user and save the change
    Then the user should remain linked to the same employee
    And the disabled status should be visible after reopening the user

  Scenario: Cancel and confirm deletion of a scenario-owned user
    Given a scenario-owned user exists
    When I start deletion and cancel the confirmation
    Then the user should remain in the list
    When I delete and confirm the same user
    Then the user should no longer appear in an exact search
