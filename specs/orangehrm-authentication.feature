@orangehrm @authentication
Feature: OrangeHRM authentication
  As an OrangeHRM user
  I want secure sign-in and sign-out behavior
  So that only authorized users can access protected areas

  Background:
    Given I have a fresh browser session

  Scenario: Sign in with valid administrator credentials
    Given I have a valid administrator account
    When I sign in with the administrator username and password
    Then I should see the Dashboard

  Scenario: Reject an invalid password
    Given I have a valid administrator username
    When I sign in with an incorrect password
    Then I should see an authentication error
    And I should remain on the login page

  Scenario: Sign out from an authenticated session
    Given I am signed in as an administrator
    When I sign out
    Then I should be returned to the login page

  Scenario: Deny direct access after sign-out
    Given I am signed out
    When I open a protected OrangeHRM URL directly
    Then I should be redirected to the login page
