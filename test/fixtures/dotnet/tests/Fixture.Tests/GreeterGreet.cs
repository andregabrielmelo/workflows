using Xunit;

namespace Fixture.Tests;

public class GreeterGreet
{
    [Fact]
    public void GreetsByName() => Assert.Equal("Hello, Ada", Greeter.Greet("Ada"));

    [Fact]
    [Trait("Category", "RequiresDocker")]
    public void IsSkippedWithoutDocker() => Assert.True(true);
}
