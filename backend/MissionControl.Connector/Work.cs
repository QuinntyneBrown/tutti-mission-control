using Tutti.MissionControl.Messages;

internal record Work(string Id,string Claimant,string Prompt,SubmitWorkflowMessage? Workflow,bool Share);
