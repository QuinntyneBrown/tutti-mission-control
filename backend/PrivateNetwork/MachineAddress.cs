using System.Net;

internal static class MachineAddress
{
    public static IPAddress Parse(string? value)
    {
        if (IPAddress.TryParse(value, out var ip) && value == ip.ToString() &&
            ip.GetAddressBytes() is [10,_,_,_] or [172,>=16 and <=31,_,_] or [192,168,_,_] or [127,0,0,1])
            return ip;
        throw new InvalidOperationException("Expected a private IPv4 address or numeric loopback.");
    }
}
