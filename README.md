# workflows

Reusable GitHub Actions workflows, composite actions and starter files for .NET and Angular
repositories, so a new project starts with the same CI and conventions.

## Reusable workflows

Call them pinned to a release's commit SHA, with the tag as a comment (Dependabot keeps both
current):

```yaml
jobs:
  build:
    uses: andregabrielmelo/workflows/.github/workflows/dotnet-ci.yml@<sha> # v1.0.0
    with:
      solution: MyApp.slnx
```

| Workflow | What it does | Inputs |
|---|---|---|
| `dotnet-ci.yml` | restore `--locked-mode`, CSharpier check, build (analyzers as errors come from the project), test on Microsoft.Testing.Platform | `solution` (required), `working-directory`, `docker` (false skips `Category=RequiresDocker`), `runs-on`, `configuration` |
| `angular-ci.yml` | `npm ci`, then the npm scripts you name, in order | `working-directory`, `node-version` (24), `scripts` (`format:check lint test build`) |
| `secret-scan.yml` | gitleaks over the whole history, from a pinned, checksum-verified release (no licensed action) | none; false positives go in the caller's `.gitleaksignore` |
| `pr-conventions.yml` | branch names and targets for the flow, and Conventional Commits messages | `flow` (`gitflow` or `github`), `commit-types` |
| `npm-release.yml` | release-please for a repository with one npm package at its root, then `npm publish --provenance` with trusted publishing; same permissions, and an `npm` environment | `node-version`, `config-file`, `manifest-file` |

`flow: gitflow` lets `main` take `release/*` and `hotfix/*`, and `develop` take `feature/*`,
`release/*`, `hotfix/*` and `dependabot/*`. `flow: github` lets `main` take `feature/*`, `fix/*`,
release-please's branches and `dependabot/*`.

## Composite actions

For steps reused inside a repository's own jobs:

| Action | What it does |
|---|---|
| `actions/setup-dotnet` | the SDK from `global.json`, NuGet cache by lock file, `dotnet tool restore` |
| `actions/setup-node` | Node with npm's cache, `npm ci` |
| `actions/install-playwright-chromium` | Chromium and its system dependencies for Playwright for .NET |
| `actions/nuget-publish` | packs a project and pushes it to nuget.org with trusted publishing; inputs `project` and `user` (the policy creator's profile name). The job goes in the package's own `release.yml` (`templates/dotnet-package`), with `id-token: write` and the `nuget` environment: nuget.org refuses a job defined in another repository's reusable workflow |

## Starter files

Copied into a new repository once, then owned by it: there's no sync. Customize what the comments
say.

| Folder | Files |
|---|---|
| `templates/general` | `.gitattributes` (LF), `.gitleaksignore`, `.github/dependabot.yml` (with `Redakas.*` and `@redakas/*` groups), `.github/workflows/conventions.yml` |
| `templates/dotnet` | `.editorconfig` (formatting, style and the analyzer severities), `Directory.Build.props` (the recommended analyzers, warnings as errors, code style in the build), `Directory.Packages.props`, `global.json`, `.config/dotnet-tools.json` (CSharpier), `.vscode/extensions.json`, `.github/workflows/ci.yml` |
| `templates/angular` | `eslint.config.js` (on `@redakas/eslint-config`), `.vscode/extensions.json`, `.github/workflows/ci.yml` |
| `templates/dotnet-package` | a repository for one NuGet package: `Directory.Build.props` (package metadata, the README packed), `tests/Directory.Build.props`, release-please's config, `ci.yml`, `release.yml` and `conventions.yml`, `dependabot.yml`, `scripts/pack-local.sh`, `CONTRIBUTING.md` (`__PACKAGE__` and `__REPO__` to replace) |
| `templates/npm-package` | a repository for one npm package: release-please's config, `ci.yml`, `release.yml` and `conventions.yml`, `dependabot.yml`, `.gitignore`, `.prettierignore`, `CONTRIBUTING.md` (`__PACKAGE__` to replace) |

## Redakas packages

Each package the templates point at is its own repository, with its own version, changelog and
release. The code was copied from [Cartly](https://github.com/andregabrielmelo/cartly) and made
generic; Cartly's copies are a historical reference, not a fork kept in sync.

| NuGet package | What it is | Baseline? |
|---|---|---|
| [Redakas.SharedKernel](https://github.com/andregabrielmelo/Redakas.SharedKernel) | entities, aggregate roots, value objects, domain events with their Mediator dispatcher and handler, and the Specification repositories | **recommended** for a domain model |
| [Redakas.Results](https://github.com/andregabrielmelo/Redakas.Results) | `Result<T>` and `Result` as C# 15 unions (.NET 11) | recommended where handlers return failures |
| [Redakas.Enumerations](https://github.com/andregabrielmelo/Redakas.Enumerations) | `Currency`, `MeasurementUnit` smart enums | optional |
| [Redakas.ValueObjects](https://github.com/andregabrielmelo/Redakas.ValueObjects) | `Money`, `Quantity`, `ExchangeRate`, `EmailAddress`, `PhoneNumber` (.NET 11) | optional |
| [Redakas.Mediator](https://github.com/andregabrielmelo/Redakas.Mediator) | logging and HybridCache caching behaviors, and the dispatcher's registration | optional, with martinothamar/Mediator |
| [Redakas.EntityFrameworkCore](https://github.com/andregabrielmelo/Redakas.EntityFrameworkCore) | timestamp, optimistic lock and domain event interceptors, and the `IHasTimestamps`/`IHasOptimisticLock` markers they look for | optional, with EF Core |

| npm package | What it is |
|---|---|
| [@redakas/prettier-config](https://github.com/andregabrielmelo/redakas-prettier-config) | Prettier options, with Angular's parser for HTML |
| [@redakas/eslint-config](https://github.com/andregabrielmelo/redakas-eslint-config) | flat configs: `typescript` (strict, type-aware), `angular` (components, templates, accessibility), `testing` (spec overrides) |
| [@redakas/tsconfig](https://github.com/andregabrielmelo/redakas-tsconfig) | `base.json` (strict) and `angular.json` (strict templates) |

Only what isn't about one application is packaged. HTTP mapping of results and exceptions,
authentication, repositories over Ardalis.Specification, persistence exceptions, value converters,
Angular services and UI components stay in each application.

### How the NuGet packages depend on each other

An arrow points at what a package depends on; nothing points back.

```mermaid
flowchart LR
    SK[Redakas.SharedKernel] --> MA[(Mediator.Abstractions)]
    SK --> SP[(Ardalis.Specification)]
    EN[Redakas.Enumerations] --> SE[(Ardalis.SmartEnum)]
    RE[Redakas.Results<br/>BCL only, net11.0]
    VO[Redakas.ValueObjects<br/>net11.0] --> SK
    VO --> EN
    VO --> RE
    ME[Redakas.Mediator] --> SK
    ME --> MX[(HybridCache, Options,<br/>Logging, DI abstractions)]
    EF[Redakas.EntityFrameworkCore] --> SK
    EF --> EFC[(Microsoft.EntityFrameworkCore)]
```

- **Redakas.SharedKernel is the only package the others share.** It depends on
  Mediator.Abstractions, Ardalis.Specification and the logging abstractions, for its domain event
  dispatcher and its repositories. Redakas.Results depends on nothing; its CI fails if its
  nuspec ever declares a dependency.
- **Redakas.Mediator and Redakas.EntityFrameworkCore don't know each other.** They meet through the
  kernel's `IDomainEventDispatcher`: the EF interceptor calls the port after a save, and the
  kernel's `MediatorDomainEventDispatcher`, which Redakas.Mediator registers, implements it.
- **A package declares the lowest version of a dependency that works,** so it never forces a
  consumer to upgrade; a breaking change in a dependency that reaches its API is a major version of
  it. A major version of Redakas.Results is one of Redakas.ValueObjects too.
- **Release in dependency order:** SharedKernel, Results and Enumerations first, then the rest;
  for npm, prettier-config and tsconfig before eslint-config.

| Package | Targets | Why |
|---|---|---|
| SharedKernel, Enumerations, Mediator, EntityFrameworkCore | `net10.0`, `net11.0` | .NET 10 is the LTS; Mediator and EF Core get each framework's own Microsoft.Extensions and EF Core major |
| Results, ValueObjects | `net11.0` | C# 15 union types |

### Starting a project with them

1. Copy `templates/dotnet` (and `templates/angular`, `templates/general`).
2. .NET: add
   `<PackageVersion Include="Redakas.SharedKernel" Version="2.0.0" />` and the optional packages
   where they're needed: Core references SharedKernel (and Results, ValueObjects), Infrastructure
   references EntityFrameworkCore, and the composition root wires them together:

   ```csharp
   builder.Services.AddMediator(options =>
   {
       options.ServiceLifetime = ServiceLifetime.Scoped;
       options.PipelineBehaviors = [typeof(LoggingBehavior<,>), typeof(CachingBehavior<,>)];
   });

   // HybridCache with Redis behind it, and the caching behavior's settings.
   builder.Services.AddStackExchangeRedisCache(options =>
       options.Configuration = builder.Configuration.GetConnectionString("cache")
   );
   builder.Services.AddHybridCache();
   builder.Services.AddMediatorCaching().BindConfiguration(CachingSettings.SectionName);

   // EF Core with the aggregate interceptors, and events dispatched through Mediator.
   builder.Services.AddAggregateInterceptors();
   builder.Services.AddMediatorDomainEventDispatcher();
   builder.Services.AddDbContext<AppContext>(
       (provider, options) =>
           options
               .UseNpgsql(builder.Configuration.GetConnectionString("app"))
               .AddInterceptors(provider.GetServices<ISaveChangesInterceptor>())
   );
   ```

3. npm:

   ```bash
   npm install --save-dev prettier @redakas/prettier-config \
     eslint @eslint/js typescript-eslint angular-eslint @redakas/eslint-config \
     @redakas/tsconfig
   ```

   `package.json` gets `"prettier": "@redakas/prettier-config"`, `tsconfig.json` extends
   `@redakas/tsconfig/angular.json`, and `eslint.config.js` (in `templates/angular`) builds on
   `angularConfig({ tsconfigRootDir: import.meta.dirname, prefix: 'app' })` and `testingConfig()`.

The npm configs were checked against Cartly's `frontend/` (261 files): `@redakas/eslint-config`
resolves the same rules, with the same options, as Cartly's own config, and both report no
problems; Prettier with `@redakas/prettier-config` accepts every file.

### Working on several at once

Clone the repositories side by side. A change to one NuGet package is tried in another with
`scripts/pack-local.sh` and a `nuget.config` in the folder above them that adds the local feed; an
npm package names another as `file:../redakas-<name>` until that one is published. Each
repository's `CONTRIBUTING.md` has the details.

## Testing a change

`.github/workflows/self-test.yml` calls every workflow against the fixtures in `test/fixtures`, as
a consumer would, except the two release workflows, which would cut real releases: a change to them
is tried on a package repository's release pull request. A change to a workflow's inputs is a breaking change for its callers: mark the
commit `feat!:` so release-please makes a major version.

## License

MIT
