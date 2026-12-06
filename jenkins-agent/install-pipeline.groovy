import com.cloudbees.jenkins.GitHubPushTrigger
import com.cloudbees.jenkins.plugins.sshcredentials.impl.BasicSSHUserPrivateKey
import com.cloudbees.plugins.credentials.CredentialsScope
import com.cloudbees.plugins.credentials.SystemCredentialsProvider
import com.cloudbees.plugins.credentials.domains.Domain
import hudson.model.Node
import hudson.plugins.git.BranchSpec
import hudson.plugins.git.GitSCM
import hudson.plugins.sshslaves.SSHLauncher
import hudson.plugins.sshslaves.verifiers.ManuallyProvidedKeyVerificationStrategy
import hudson.slaves.DumbSlave
import jenkins.model.Jenkins
import org.jenkinsci.plugins.workflow.cps.CpsScmFlowDefinition
import org.jenkinsci.plugins.workflow.job.WorkflowJob
import org.jenkinsci.plugins.workflow.job.properties.PipelineTriggersJobProperty

def jenkins = Jenkins.get()
def input = new File(jenkins.rootDir, 'shopping-pipeline-install')
def credentialId = 'shopping-docker-ssh'
def store = SystemCredentialsProvider.getInstance().getStore()
if (!store.getCredentials(Domain.global()).any { it.id == credentialId }) {
    def privateKey = new File(input, 'agent-key').getText('UTF-8')
    def credential = new BasicSSHUserPrivateKey(
        CredentialsScope.GLOBAL, credentialId, 'jenkins',
        new BasicSSHUserPrivateKey.DirectEntryPrivateKeySource(privateKey), null,
        'Shopping Docker agent'
    )
    store.addCredentials(Domain.global(), credential)
}

def hostKey = new File(input, 'agent-host-key.pub').getText('UTF-8').trim()
def launcher = new SSHLauncher('jenkins-agent', 22, credentialId)
launcher.setSshHostKeyVerificationStrategy(new ManuallyProvidedKeyVerificationStrategy(hostKey))
def agent = new DumbSlave('shopping-docker', '/home/jenkins/agent', launcher)
agent.setLabelString('shopping-docker')
agent.setNumExecutors(1)
agent.setMode(Node.Mode.EXCLUSIVE)
if (jenkins.getNode(agent.nodeName) == null) {
    jenkins.addNode(agent)
} else {
    jenkins.updateNode(agent)
}

def job = jenkins.getItemByFullName('shopping-deploy', WorkflowJob)
if (job == null) {
    job = jenkins.createProject(WorkflowJob, 'shopping-deploy')
}
def scm = new GitSCM(
    GitSCM.createRepoList('https://github.com/paoloose/jenkins-demo.git', null),
    [new BranchSpec('*/main')], null, null, []
)
job.setDefinition(new CpsScmFlowDefinition(scm, 'Jenkinsfile'))
if (job.getProperty(PipelineTriggersJobProperty) == null) {
    job.addProperty(new PipelineTriggersJobProperty([new GitHubPushTrigger()]))
}
job.save()
println('Shopping pipeline and Docker agent configured')
