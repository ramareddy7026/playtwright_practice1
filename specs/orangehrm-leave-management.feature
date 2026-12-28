@orangehrm @leave
Feature: OrangeHRM leave management
  As an employee
  I want to apply for and review leave
  So that my time away from work is recorded accurately

  Background:
    Given I am signed in as an employee
    And I am on the Leave area

  Scenario: Apply for leave with valid details
    Given a leave type is available for my account
    When I submit a leave request with valid dates and a comment
    Then the leave request should be saved
    And the request should appear in my leave list

  Scenario: Reject missing required leave details
    When I submit a leave request without required fields
    Then required-field validation should be displayed
    And no leave request should be created

  Scenario: Reject an invalid leave date range
    When I submit a leave request whose end date is before its start date
    Then an invalid date-range error should be displayed
    And the request should not be saved

  Scenario: Cancel a pending leave request
    Given I have a pending leave request
    When I cancel that request
    Then the request should no longer be pending
    And a cancellation confirmation should be displayed

  Scenario: Review leave request status
    Given I have submitted leave requests with different statuses
    When I open my leave list
    Then each request should show its current status
    And I should be able to distinguish pending, approved, and rejected requests
