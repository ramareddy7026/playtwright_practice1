# 

## Application Overview

@orangehrm @sanity
Feature: OrangeHRM application sanity

  Background:
    Given I have a fresh browser session

  @sanity
  Scenario: Verify core administrator flows are reachable
    Given I have valid administrator credentials
    When I sign in to OrangeHRM
    Then I should see the Dashboard
    And the sidepanel should show Admin, PIM, Leave, and Dashboard
    When I open PIM
    Then I should see the Employee Information page
    When I open Leave
    Then I should see the Leave List page
    When I open Admin
    Then I should see the System Users page
    When I sign out
    Then I should be returned to the login page

## Test Scenarios
