using Yarp.ReverseProxy.Forwarder;

internal sealed class SiteHeaders : HttpTransformer
{
    public override async ValueTask TransformRequestAsync(HttpContext context,HttpRequestMessage request,
        string destinationPrefix,CancellationToken cancellationToken)
    {
        await base.TransformRequestAsync(context,request,destinationPrefix,cancellationToken);
        request.Headers.Host=context.Request.Host.Value;
    }
}
