import os
from shutil import rmtree, copytree
from setuptools import setup
from setuptools.command.sdist import sdist


class CustomSdist(sdist):
    """Customized sdist to rename resource package from src.main.resources to lcdp_api.resources"""

    def run(self):
        if os.path.exists("lcdp_api"):
            rmtree("lcdp_api")
        copytree("src/main/resources", "lcdp_api/resources")
        with open('lcdp_api/__init__.py', 'w'): pass
        with open('lcdp_api/resources/__init__.py', 'w'): pass
        sdist.run(self)
        if os.path.exists("lcdp_api"):
            rmtree("lcdp_api")


# Branch naming is like bugfix/LDS-1234-bug-title
def format_branch_name(branch_name):
    return branch_name.replace("/", "-")


setup(
    name='lcdp_api',
    version_config={
        "dev_template": "{branch}.dev{ccount}",
        "branch_formatter": format_branch_name,
    },
    setup_requires=['lcdp-setuptools-git-versioning>=1.3.7'],
    packages=['lcdp_api.resources'],
    package_data={'lcdp_api.resources': ['*.yaml']},
    license='Apache-2.0',
    description='Rest api specification for Le Comptoir Des Pharmacies',
    long_description='Rest api specification for Le Comptoir Des Pharmacies',
    author='Le Comptoir Des Pharmacies',
    author_email='g.thrasibule@lecomptoirdespharmacies.fr',
    url='https://bitbucket.org/lecomptoirdespharmacies/lcdp-api',
    keywords=['openapi', 'rest-api', 'rest', 'openapi3'],
    cmdclass={'sdist': CustomSdist},
)
