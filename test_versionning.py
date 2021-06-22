from setuptools_git_versioning import version_from_git

test = version_from_git()
print("Calculated version ----------: " + test)