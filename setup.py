import os
import re
import glob
import shutil
from setuptools import setup
from setuptools.command.build_py import build_py

TOP_LEVEL_PACKAGE_NAME = "lcdp_api"

class CustomBuild(build_py):
  def run(self):
    # Run classic build that will convert ghost_package to toplevel
    build_py.run(self)

    # Find toplevel and add files in it
    toplevel_package = os.path.join(self.build_lib, TOP_LEVEL_PACKAGE_NAME)
    for file in glob.glob("src/main/resources/*.yaml"):
      shutil.copy(file, toplevel_package)

# Branch naming is like bugfix/LDS-1234-bug-title
def format_branch_name(name):
  # If branch has name like "bugfix/issue-1234-bug-title", take only "1234" part
  pattern = re.compile('^(bugfix|feature|hotfix|proposal|release)\/LDS-([0-9]+)-\S+')

  match = pattern.search(name)
  if match:
    return match.group(2)

  # function is called even if branch name is not used in a current template
  # just left properly named branches intact
  if name == "master":
    return name

  # fail in case of wrong branch names like "bugfix/issue-title"
  raise ValueError(f"Wrong branch name: {name}")


setup(
  name=TOP_LEVEL_PACKAGE_NAME,
  version_config={
    "dirty_template": "{tag}.{branch}{ccount}",
    "dev_template": "{tag}.{branch}{ccount}",
    "branch_formatter": format_branch_name,
  },
  setup_requires=['lcdp-setuptools-git-versioning>=1.3.7'],
  packages=[TOP_LEVEL_PACKAGE_NAME],
  package_data={
    # If any package contains *.txt or *.rst files, include them:
    TOP_LEVEL_PACKAGE_NAME: ['*.yaml'],
  },
  package_dir={TOP_LEVEL_PACKAGE_NAME: 'ghost_package'},
  license='Apache-2.0',
  description='Rest api specification for Le Comptoir Des Pharmacies',
  long_description='Rest api specification for Le Comptoir Des Pharmacies',
  author='Le Comptoir Des Pharmacies',
  author_email='g.thrasibule@lecomptoirdespharmacies.fr',
  url='https://bitbucket.org/lecomptoirdespharmacies/lcdp-api',
  keywords=['openapi', 'rest-api', 'rest', 'openapi3'],
  cmdclass={'build_py': CustomBuild},
)
