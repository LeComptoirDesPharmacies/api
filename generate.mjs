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

const schemaDir = path.join(__dirname, 'rest')
const schemaFiles = await glob([ path.posix.join(schemaDir, '*.yaml'), `!${path.posix.join(schemaDir, 'common.yaml')}` ])

const outputDir = path.join(__dirname, 'json_build')
await fs.emptyDir(outputDir)

const promises = await Promise.allSettled(
    schemaFiles.map(async schemaFile => {
        const schema = path.basename(schemaFile, '.yaml')
        const outputFile = path.join(outputDir, schema)
        console.log(chalk.blue(`Generating ${schema}...`))
        try {
            await quiet($`node-openapi-generator ${codegenFile} generate --generator-name json-codegen --input-spec ${schemaFile} --output ${outputFile}`)
        } catch (e) {
            console.log(chalk.red(`Could not generate ${schema}, skipping it.`))
            throw e
        }
        return schema
    })
)
const schemas = promises.filter(promise => promise.status === 'fulfilled').map(promise => promise.value)
console.log(chalk.yellow('Generation done ✨'))

const jsonDir = path.join(__dirname, 'json')
for (const schema of schemas) {
    console.log(chalk.blue(`Extracting ${schema}...`))
    await fs.move(path.join(outputDir, schema, 'operations.json'), path.join(jsonDir, `${schema}.json`), { overwrite: true })
}
console.log(chalk.yellow('Extracting done ✨'))
