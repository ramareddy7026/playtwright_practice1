@orangehrm @pim @employees
Feature: OrangeHRM PIM employee management
  As an administrator
  I want to manage employee records
  So that employee information remains accurate and uniquely identifiable

  Background:
    Given I am signed in as an administrator
    And I am on the PIM employee management area

  Scenario: Add a valid employee and verify persistence
    Given I have a unique employee name and employee identifier
    When I add the employee with valid required details
    Then a success confirmation should be displayed
    And an exact search should return the same employee name and identifier

  Scenario: Reject missing required employee fields
    When I submit the Add Employee form with required fields blank
    Then required validation should be displayed for first name and last name
    And no employee should be created

  Scenario: Search and reset employees by exact criteria
    Given a scenario-owned employee exists
    When I search by the exact employee identifier
    Then only the scenario-owned employee should be displayed
    When I reset the search filters
    Then the normal employee list should be restored

  Scenario: Edit a scenario-owned employee
    Given a scenario-owned employee exists
    When I update a permitted non-identity field and save
    Then the updated value should be displayed
    And the value should remain after reopening the employee profile

  Scenario: Cancel and confirm deletion of a scenario-owned employee
    Given a scenario-owned employee exists
    When I cancel the deletion confirmation
    Then the employee should remain in the list
    When I confirm deletion
    Then an exact search should no longer return the employee
