using System.Net.Security;
using System.Net.Sockets;
using System.Security.Cryptography.X509Certificates;

internal static class MachineTransport
{
    // Resolve only this service locally. TLS still validates the URI hostname, chain and dates.
    public static HttpMessageHandler Create(Uri origin)
    {
        if (origin.Scheme != "https" || origin.Host != "machines.home.arpa" ||
            origin.GetLeftPart(UriPartial.Authority) != origin.OriginalString || origin.UserInfo.Length != 0)
            throw new InvalidOperationException("Expected the private machine HTTPS origin.");
        var address = MachineAddress.Parse(Environment.GetEnvironmentVariable("DISPATCH_ADDRESS"));
        var ca = X509Certificate2.CreateFromPem(File.ReadAllText(
            Environment.GetEnvironmentVariable("DISPATCH_CA") ?? throw new InvalidOperationException("Set DISPATCH_CA")));
        var trust = new X509ChainPolicy {
            TrustMode = X509ChainTrustMode.CustomRootTrust,
            CustomTrustStore = { ca },
            DisableCertificateDownloads = true,
            RevocationMode = X509RevocationMode.NoCheck // Dedicated offline authority has no CRL.
        };
        return new SocketsHttpHandler {
            AllowAutoRedirect = false, UseCookies = false, UseProxy = false,
            SslOptions = new SslClientAuthenticationOptions { CertificateChainPolicy = trust },
            ConnectCallback = async (_, cancellation) => {
                var socket = new Socket(address.AddressFamily, SocketType.Stream, ProtocolType.Tcp);
                try
                {
                    await socket.ConnectAsync(address, origin.Port, cancellation);
                    return new NetworkStream(socket, ownsSocket: true);
                }
                catch { socket.Dispose(); throw; }
            }
        };
    }
}
