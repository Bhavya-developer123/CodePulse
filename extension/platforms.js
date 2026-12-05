(function () {
    function isDomain(host, domain) {
        return host === domain || host.endsWith("." + domain);
    }

    const platforms = [
        {
            id: "leetcode",
            name: "LeetCode",
            matches: function (url) {
                return isDomain(url.hostname, "leetcode.com") &&
                    /^\/problems\/[^/]+(?:\/|$)/.test(url.pathname);
            }
        },
        {
            id: "geeksforgeeks",
            name: "GeeksforGeeks",
            matches: function (url) {
                return isDomain(url.hostname, "geeksforgeeks.org") &&
                    /^\/problems?\/[^/]+(?:\/|$)/.test(url.pathname);
            }
        },
        {
            id: "hackerrank",
            name: "HackerRank",
            matches: function (url) {
                return isDomain(url.hostname, "hackerrank.com") &&
                    /^\/challenges\/[^/]+(?:\/|$)/.test(url.pathname);
            }
        }
    ];

    function detect(urlString) {
        if (typeof urlString !== "string") {
            return null;
        }

        try {
            const url = new URL(urlString);

            if (url.protocol !== "http:" && url.protocol !== "https:") {
                return null;
            }

            for (let i = 0; i < platforms.length; i++) {
                if (platforms[i].matches(url)) {
                    return {
                        id: platforms[i].id,
                        name: platforms[i].name,
                        supported: true
                    };
                }
            }

            return null;
        } catch (error) {
            return null;
        }
    }

    window.CodePulsePlatforms = {
        detect: detect
    };
})();