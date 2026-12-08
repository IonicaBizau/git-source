## Documentation

You can see below the API reference of this module.

### `withSshGitSuffix(parsed)` <sup><small><kbd>function</kbd></small></sup>

Makes the ssh stringification of shorthand sources end in `.git` (e.g. `git@github.com:owner/repo.git`), while keeping the http(s) urls without the suffix.

#### Params
- **GitUrl** `parsed`: The parsed url object.

#### Return
- **GitUrl** The same object.

