@orangehrm @ess @access-control
Feature: OrangeHRM ESS access boundaries
  As an employee self-service user
  I want access limited to my own information and permitted actions
  So that administrative data remains protected

  Background:
    Given a scenario-owned employee and enabled ESS account exist
    And I am signed in with the ESS account in a separate browser session

  Scenario: View my own employee information
    When I open My Info
    Then I should see the profile linked to my ESS account
    And I should not see another employee profile

  Scenario: Deny access to administrative user management
    When I attempt to open the Admin System Users page directly
    Then administrative user management should not be available
    And no user-management action should be exposed

  Scenario: Deny access to the PIM employee list
    When I attempt to open the PIM Employee List directly
    Then the employee list should not be available
    And no employee-management action should be exposed

  Scenario: Prevent access to another employee profile
    When I attempt to open another employee profile directly
    Then access should be denied
    And the other employee data should remain unavailable

  Scenario: Confirm denied access does not change data
    Given I attempted to access an administrative or other employee page
    When I sign in again as an administrator
    Then the scenario-owned employee and ESS account should remain unchanged
