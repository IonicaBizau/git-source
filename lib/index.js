"use strict";

const gitUrlParse = require("git-url-parse");

const PROVIDERS = {
        gist: "https://gist.github.com"
      , github: "https://github.com"
      , bitbucket: "https://bitbucket.org"
    }
  , PROVIDERS_LIST = Object.keys(PROVIDERS)
  , SSH_TYPES = ["ssh", "git+ssh", "ssh+git"]
  ;

/**
 * withSshGitSuffix
 * Makes the ssh stringification of shorthand sources end in `.git`
 * (e.g. `git@github.com:owner/repo.git`), while keeping the http(s)
 * urls without the suffix.
 *
 * @param {GitUrl} parsed The parsed url object.
 * @return {GitUrl} The same object.
 */
function withSshGitSuffix(parsed) {
    parsed.toString = function (type) {
        type = type || this.protocol;
        const obj = Object.assign({}, this, {
            git_suffix: this.git_suffix || SSH_TYPES.includes(type)
        });
        return gitUrlParse.stringify(obj, type);
    };
    return parsed;
}

module.exports = function gitSource(input) {

    // Local paths
    if (input.startsWith("~") || input.startsWith("/") || input.startsWith(".")) {
        return gitUrlParse(input);
    }

    // Full urls (https://..., git@host:owner/repo, ...)
    if (~input.indexOf("://") || ~input.split(":")[0].indexOf("@")) {
        return gitUrlParse(input);
    }

    let splits = input.split(":")
      , source = splits[0]
      , target = splits.slice(1).join(":")
      ;

    // No provider prefix: `owner/repo` defaults to GitHub,
    // anything else is a local path
    if (splits.length === 1) {
        target = source;
        source = target.split("#")[0].split("/").length === 2 ? "github" : "file";
    }

    if (source === "file") {
        let parsed = gitUrlParse(`file:${target}`);
        parsed.protocol = "file";
        return parsed;
    }

    if (~PROVIDERS_LIST.indexOf(source)) {
        if (source !== "gist" && target.split("#")[0].split("/").length !== 2) {
            return gitUrlParse(input);
        }
        return withSshGitSuffix(gitUrlParse(`${PROVIDERS[source]}/${target}`));
    }

    return gitUrlParse(input);
};
