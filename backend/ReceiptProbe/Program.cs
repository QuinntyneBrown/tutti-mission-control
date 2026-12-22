using System.Text.Json;
using MissionControl.Api;
using Tutti.MissionControl.Messages;

// Acceptance adapter only. Production obtains the board from an authorized context.
try
{
    var receipt = new BoardStore(args[0]).Submit(args[1], MessageJson.DeserializeSubmitJob(args[2]));
    Console.WriteLine(MessageJson.SerializeJobReceipt(receipt));
}
catch (SubmissionConflictException) { Console.WriteLine("conflict"); }
catch (Exception error) when (error is ArgumentException or JsonException) { Console.WriteLine("invalid"); }
