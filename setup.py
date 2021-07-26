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

setup(
  name="lcdp-api",
  version_config={
    "count_commits_from_version_file": True,
    "dirty_template": "{tag}.dev{ccount}",
    "dev_template": "{tag}.dev{ccount}",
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
