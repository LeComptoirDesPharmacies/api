import os
from setuptools import setup
import re

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))

with open(os.path.join(CURRENT_DIR, "requirements.txt"), "r") as f:
    requirements = f.read().split("\n")


# Branch naming is like bugfix/LDS-1234-bug-title
def format_branch_name(branch_name):
    return branch_name.replace("/", "-")

setup(
    name='lcdp-api',
    version_config={
        "dirty_template": "{branch}.dev{ccount}",
        "dev_template": "{branch}.dev{ccount}",
        "branch_formatter": format_branch_name,
    },
    setup_requires=['setuptools-git-versioning'],
    license='Apache-2.0',
    description='Rest api specification for Le Comptoir Des Pharmacies',
    long_description='Rest api specification for Le Comptoir Des Pharmacies',
    author='Le Comptoir Des Pharmacies',
    author_email='g.thrasibule@lecomptoirdespharmacies.fr',
    url='https://bitbucket.org/lecomptoirdespharmacies/lcdp-api',
    keywords=['openapi', 'rest-api', 'rest', 'openapi3'],
    install_requires=requirements,
)