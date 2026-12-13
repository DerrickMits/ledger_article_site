---
title: "GoHighLevel Sales Pipeline: From New Lead to Closed Sale"
date: "2026-12-12"
readTime: "10 min read"
excerpt: "A beginner-friendly guide to building and using a sales pipeline in GoHighLevel—from form capture and opportunity creation through follow-up, qualification, and Won or Lost outcomes."
author: "Derrick Odiwuor"
category: "Technical Guide"
executiveSummary:
  bottleneck: "Teams add pipeline stages and automations before agreeing on ownership, qualification, duplicate handling, and what counts as a closed deal—creating stale cards, inconsistent follow-up, and unreliable reporting."
  fix: "Define the sales process, create a simple pipeline, connect one filtered form trigger to opportunity creation and a follow-up task, test duplicate behavior, then move cards through clear stage rules and record the actual Won or Lost status."
  outcome: "A working GoHighLevel pipeline where every inquiry has an owner and next action, opportunities reflect real progress, and closed-deal reporting matches the team's agreed definitions."
  readTime: 1
---

# GoHighLevel Sales Pipeline: From New Lead to Closed Sale

*A beginner-friendly guide to building and using a sales pipeline in GoHighLevel, also known as GHL or HighLevel.*

## The simple idea

A sales pipeline is a visual way to track potential deals. In GoHighLevel, each deal appears as an **opportunity card** in a stage on the pipeline board. As the sales team makes progress, the card moves across the board. When a decision is made, the deal is marked **Won** or **Lost**.

A common journey looks like this:

**A prospect submits an inquiry → GHL creates or updates a contact → a workflow creates an opportunity → a salesperson follows up and qualifies the prospect → the opportunity moves through the sales stages → the deal is marked Won or Lost.**

You can run the process manually, automate some of it, or use a mix of both. Start with a simple process that people can keep up to date, then automate the repetitive parts.

## Key terms in plain English

- **Contact:** The person or business in your CRM, with details such as a name, email address and phone number.
- **Lead:** A prospect who might buy. In this guide, this is a description of the prospect, not a separate record you must convert in GHL.
- **Opportunity:** A potential sale associated with a contact. One contact can have more than one opportunity if your settings and process allow it.
- **Pipeline:** The board that organizes opportunities through your sales process.
- **Stage:** A column on that board, such as New Lead or Proposal Sent. It shows where the deal is in the process.
- **Status:** The overall outcome of the opportunity: Open, Won, Lost or Abandoned. Stage and status are different: for example, a deal can be in the Proposal Sent stage and still have an Open status.
- **Workflow:** An automation built from a trigger and one or more actions.
- **Trigger:** The event that starts a workflow, such as a form submission.

Unlike a Salesforce-style Lead conversion, the GHL example in this guide does not require converting a separate Lead object into an opportunity. The contact is the person, the opportunity is the deal, and a deal becomes a sale when it meets your business’s definition of a win and is marked Won. See HighLevel’s [pipeline and opportunities guide](https://help.gohighlevel.com/support/solutions/articles/155000005062-getting-started-setup-pipelines) and [opportunity statuses](https://help.gohighlevel.com/support/solutions/articles/48000982199-editing-opportunities-status).

## What starts the process?

A lead can arrive through a website form, a referral, a call, an appointment booking, an ad form or a salesperson’s own outreach. That real-world event is the reason a prospect enters your sales process.

A **workflow trigger** is the event GHL listens for. For the setup below, the trigger is **Form Submitted**, filtered to one specific inquiry form. Once the workflow is published, a qualifying submission can start actions such as creating an opportunity and assigning a follow-up task. Other triggers can be used for other sources, such as a booked appointment or an added contact tag. See [HighLevel’s Form Submitted guide](https://help.gohighlevel.com/support/solutions/articles/155000002550).

A trigger does not decide whether someone is qualified or whether a deal is won. Your team sets those rules, and an automation only follows the conditions you configure.

## An example pipeline

These are suggested stages, not a required GHL template. Change them to match how your team sells.

1. **New Lead:** An inquiry has arrived and needs an owner and first response.
2. **Contacted:** A team member has reached out or spoken with the prospect.
3. **Qualified / Discovery:** The team has confirmed a plausible need and is exploring the fit, decision process and timing.
4. **Proposal Sent:** The prospect has received a proposal or quote.
5. **Negotiation / Decision:** The prospect is reviewing the offer or discussing terms.

Mark the opportunity **Won** when the agreed win condition happens, such as a signed agreement. Mark it **Lost** when the deal will not proceed, and record why. These are opportunity statuses, not just column names. HighLevel also offers **Abandoned** for opportunities no longer being worked. Agree internally on how Lost and Abandoned should be used so the reports are meaningful.

## Before you set anything up

1. Choose the right GHL **sub-account** for the business. If you manage multiple businesses, check the account name before creating anything.
2. Decide who will review new inquiries and how quickly they should receive a follow-up task.
3. Write a brief definition of each stage and what qualifies a prospect. For example: a real need, a good fit for the service, and an identified next conversation. Your team should choose its own criteria.
4. Agree on what counts as Won, what counts as Lost, and how the team will record a lost reason.
5. Decide whether the same contact can legitimately have multiple deals, such as separate services or repeat purchases. This affects duplicate settings.
6. Confirm the team has the appropriate account permissions. Form sharing, message sending, and some features depend on the account’s configuration. Make sure any follow-up messages follow the business’s consent and communication rules.

## Step-by-step setup

### Step 1: Create the pipeline

1. Open the correct sub-account and select **Opportunities** in the left menu.
2. Select **Pipelines**, then **Create New Pipeline**.
3. Give it a clear name, such as **New Business Sales**.
4. Add the stages your team agreed on, such as New Lead, Contacted, Qualified / Discovery, Proposal Sent, and Negotiation / Decision. Arrange them in the order the team will use.
5. Save the pipeline.

HighLevel’s [pipeline creation instructions](https://help.gohighlevel.com/en/support/solutions/articles/155000001985) describe adding and arranging stages. Its updated pipeline experience may display slightly different controls, and its documentation says Won and Lost are provided automatically in that experience. Use the opportunity’s actual **status** to record the outcome rather than relying only on a custom stage name.

### Step 2: Create a form to capture inquiries

If you already have a suitable GHL form, use it and skip to the next step.

1. Go to **Sites → Forms** and select **Create New Form**.
2. Start with a blank form or a template. Add the fields you need, such as name, email, phone and a short description of the prospect’s need. Make appropriate fields required.
3. Configure the thank-you message or redirect and save the form.
4. Preview it and submit test information. Check the **Submissions** tab to confirm the response arrived.
5. When ready, use **Integrate** to get a direct link or embed code for your website or funnel.

See [HighLevel’s contact form guide](https://help.gohighlevel.com/support/solutions/articles/155000004549-how-to-create-a-contact-form-in-highlevel-step-by-step-guide). Ask only for information the team will use and collect the permissions your communication process requires.

### Step 3: Create the workflow and choose its trigger

1. Go to **Automation → Workflows**.
2. Select **Create Workflow → Start from Scratch** and give the workflow a recognizable name, such as **Website Inquiry to Sales Pipeline**.
3. Select **Add New Trigger** and choose **Form Submitted**.
4. Add the **Form Is** filter and select the inquiry form created above.
5. Save the trigger.

Filtering to the correct form keeps unrelated submissions from entering this pipeline. The precise labels may vary with your GHL layout. The [Form Submitted trigger guide](https://help.gohighlevel.com/support/solutions/articles/155000002550) shows the filter and testing process.

### Step 4: Create the opportunity

1. In the workflow, select the **+** beneath the trigger and search the actions for **Create Opportunity**.
2. Select your new pipeline and choose **New Lead** as the starting stage.
3. Give the opportunity a meaningful name, or use the contact-based default. Set the source to **Website** if that accurately describes this form.
4. Set the opportunity status to **Open**. Add a value only when your team has a reasonable estimate. A default value of zero should not be read as a confirmed sale value.
5. Choose the duplicate-opportunity behavior deliberately, then save the action.

HighLevel’s [Create Opportunity action guide](https://help.gohighlevel.com/support/solutions/articles/155000004752-workflow-action-create-opportunity) explains these fields. Some HighLevel starter guidance uses the older combined name **Create/Update Opportunity**. If your account displays different action names, use the action available in your account and test its behavior before publishing.

**Important duplicate choice:** HighLevel says the Create Opportunity action checks for an existing opportunity using the contact ID. When duplicate creation is disabled, an existing opportunity for that contact can prevent a new one from being created. That reduces duplicate cards, but it can also hide a legitimate second deal. When duplicates are enabled, repeat submissions can create extra cards. Test both the initial inquiry and a repeat inquiry using your actual account settings, and agree on how staff will spot and handle both cases.

### Step 5: Add a follow-up task

1. Select the next **+** in the workflow and search for **Add Task**.
2. Enter a clear title, such as **Follow up on website inquiry**.
3. Add any useful instructions, assign the task to the intended team member, and set the due date or deadline using your team’s agreed response time.
4. Save the action.

HighLevel’s [Add Task guide](https://help.gohighlevel.com/support/solutions/articles/155000003375-workflow-action-add-task) describes task title, assignment and due date. Verify that the assigned person can see the task. An opportunity’s owner and a task’s assigned user are separate things, so check both rather than assuming they match.

Optional: add an internal notification or an acknowledgment email if the team needs one. Configure the sender and consent settings first, and avoid sending duplicate confirmations if the form already has an auto-responder.

### Step 6: Save, test and publish

1. Save the workflow. Use the workflow’s test option with sample data, if available, to check the trigger and actions.
2. When you are ready for an end-to-end test, publish the workflow, then submit the selected form with a test contact. A draft workflow should not be assumed to process live submissions.
3. Check the submission, contact record, opportunity card, pipeline, stage, Open status and assigned follow-up task. Check that any enabled notification reaches the right person.
4. Submit again using the same contact and confirm the duplicate setting behaves as intended. Also test a genuinely separate deal if repeat business matters.
5. If anything is wrong, put the workflow back in draft while you correct it, then repeat the test. Share the form widely only after the process works as intended.

Use test details that will not contact a real prospect. If a workflow includes emails or texts, arrange safe test recipients and check the sending settings first.

## How the team works the pipeline

### Follow up and qualify

The assigned person reviews the inquiry, contacts the prospect, logs the conversation or notes in GHL, and creates the next task. They move the opportunity to **Contacted** once the team’s definition for that stage is met.

During discovery, the salesperson checks whether the prospect has a relevant need, whether the service is a fit, who will be involved in the decision, and what should happen next. If the prospect meets the team’s qualification standard, move the card to **Qualified / Discovery**. If not, record the reason and use the status your team has agreed on. If the prospect may be a fit later, set a follow-up rather than automatically treating the deal as won or lost.

### Move the deal forward

As the deal progresses, move the opportunity card to the appropriate stage on the board or edit the opportunity. Record the next action, owner, relevant amount, and decision date as your team learns them. A proposal stage should mean the proposal was actually sent, not just that someone plans to send one.

You can later add workflows for events such as a stage change. For example, a move to Proposal Sent could create a reminder to follow up. Build and test one automation at a time.

### Close the sale

1. Open **Opportunities** and locate the correct opportunity card.
2. Open it and find its **Status** field.
3. Select **Won** if the deal meets your agreed win condition, or **Lost** if the prospect will not proceed. Confirm the change.
4. If Lost, record the reason using the fields available in your account. If Won, record the agreed next step and hand the client to the person responsible for onboarding or delivery.

HighLevel also documents dragging a card to a status target on the board. See [Editing Opportunity Status](https://help.gohighlevel.com/support/solutions/articles/48000982199-editing-opportunities-status). A card being in a column called “Won” is not a substitute for checking that the opportunity’s actual status is Won.

## Optional: automate a stage change safely

If you later want an event to update an existing deal automatically:

1. Create or open a workflow in **Automation → Workflows** and choose the event that should start it.
2. Make sure the workflow identifies the exact opportunity to update. An opportunity-based trigger can provide that context. For a contact-based trigger such as a form submission, use **Find Opportunity** when needed and configure it to select the intended deal.
3. Add **Update Opportunity**, choose the fields to change, select the right pipeline and stage, and save the action.
4. Test with a contact that has one opportunity and, if your business permits it, with a contact that has multiple opportunities. Confirm the correct card changes and no unrelated deal is moved.

HighLevel notes that creating an opportunity earlier in a workflow does not automatically give a later Update Opportunity action the correct opportunity context. Its [Update Opportunity guide](https://help.gohighlevel.com/support/solutions/articles/155000004753-workflow-action-create-update-opportunity) explains the need for an opportunity trigger or a Find Opportunity step. For a first setup, moving stages manually is often easier to control.

## Example from beginning to end

A prospective client fills out a website inquiry. The form submission starts the published workflow. GHL captures the contact information, creates an Open opportunity in New Lead, and assigns a follow-up task. A salesperson responds, confirms that the request fits the business, and moves the card through the relevant stages. The team sends a proposal and records the discussion. If the prospect signs and that meets the company’s win definition, the salesperson marks the opportunity Won. If the prospect declines, the salesperson marks it Lost and records why.

## Sources

- [Getting Started: Pipelines and Opportunities](https://help.gohighlevel.com/support/solutions/articles/155000005062-getting-started-setup-pipelines)
- [How to Create Pipelines](https://help.gohighlevel.com/en/support/solutions/articles/155000001985)
- [Create a Contact Form](https://help.gohighlevel.com/support/solutions/articles/155000004549-how-to-create-a-contact-form-in-highlevel-step-by-step-guide)
- [Form Submitted Workflow Trigger](https://help.gohighlevel.com/support/solutions/articles/155000002550)
- [Create Opportunity Workflow Action](https://help.gohighlevel.com/support/solutions/articles/155000004752-workflow-action-create-opportunity)
- [Add Task Workflow Action](https://help.gohighlevel.com/support/solutions/articles/155000003375-workflow-action-add-task)
- [Update Opportunity Workflow Action](https://help.gohighlevel.com/support/solutions/articles/155000004753-workflow-action-create-update-opportunity)
- [Editing Opportunity Status](https://help.gohighlevel.com/support/solutions/articles/48000982199-editing-opportunities-status)
