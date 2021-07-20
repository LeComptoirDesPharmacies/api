import os
import re
import glob
import shutil
from setuptools import setup
from setuptools.command.build_py import build_py


class CustomBuild(build_py):
  def run(self):
    for file in glob.glob("src/main/resources/*.yaml"):
      shutil.copy(file, "python_target")
    build_py.run(self)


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
  name='lcdp_api',
  version_config={
    "dirty_template": "{tag}.{branch}{ccount}",
    "dev_template": "{tag}.{branch}{ccount}",
    "branch_formatter": format_branch_name,
  },
  setup_requires=['lcdp-setuptools-git-versioning>=1.3.7'],
  packages=['lcdp_api'],
  package_data={
    # If any package contains *.txt or *.rst files, include them:
    'lcdp_api': ['*.yaml'],
  },
  package_dir={'lcdp_api': 'python_target'},
  license='Apache-2.0',
  description='Rest api specification for Le Comptoir Des Pharmacies',
  long_description='Rest api specification for Le Comptoir Des Pharmacies',
  author='Le Comptoir Des Pharmacies',
  author_email='g.thrasibule@lecomptoirdespharmacies.fr',
  url='https://bitbucket.org/lecomptoirdespharmacies/lcdp-api',
  keywords=['openapi', 'rest-api', 'rest', 'openapi3'],
  cmdclass={'build_py': CustomBuild},
)
