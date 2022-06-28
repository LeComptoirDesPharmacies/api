#!/usr/bin/env zx

if (process.cwd() !== __dirname) {
    console.log(chalk.red("Please run this script from its directory !"))
    await $`exit 1`
}

const codegenFile = path.join(__dirname, 'node_modules', '@lcdp', 'json-codegen', 'target', 'json-codegen.jar')
if (!await fs.pathExists(codegenFile)) {
    console.log(chalk.red("json-codegen cannot be found !"))
    await $`exit 1`
}

const generatorFile = path.join(__dirname, 'node_modules', '@lcdp', 'node-openapi-generator-cli', 'bin', 'node-openapi-generator')
if (!await fs.pathExists(generatorFile)) {
    console.log(chalk.red("node-generator-cli cannot be found !"))
    await $`exit 1`
}

const schemaDir = path.join(__dirname, '..', 'rest')
const schemas = await fs.readJSON('api.json')

const outputDir = path.join(__dirname, 'build')
await fs.emptyDir(outputDir)

for (const schema of schemas) {
    console.log(chalk.blue(`Generating ${schema}...`))
    await quiet($`node-openapi-generator ${codegenFile} generate --generator-name json-codegen --input-spec ${path.join(schemaDir, `${schema}.yaml`)} --output ${outputDir}/${schema}`)
}
console.log(chalk.yellow('Generation done ✨'))

for (const schema of schemas) {
    console.log(chalk.blue(`Extracting ${schema}...`))
    await fs.move(path.join(outputDir, schema, 'operations.json'), path.join(__dirname, `${schema}.json`), { overwrite: true })
}
console.log(chalk.yellow('Extracting done ✨'))
