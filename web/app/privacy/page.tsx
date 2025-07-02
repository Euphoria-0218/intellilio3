import React from 'react';

const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-foreground mb-4">隐私协议与用户政策</h1>
        <p className="text-lg text-muted-foreground">最后更新日期：2025年4月3日</p>
      </div>

      <div className="bg-card shadow rounded-lg p-6 mb-8">
        <h2 className="text-2xl font-semibold text-card-foreground mb-4">隐私政策</h2>
        
        <section className="mb-6">
          <h3 className="text-xl font-medium text-card-foreground/90 mb-2">1. 信息收集</h3>
          <p className="text-muted-foreground mb-4">
            智源南狮服务团队收集您在使用我们的AI大模型服务时提供的信息，包括但不限于：
          </p>
          <ul className="list-disc pl-5 text-muted-foreground space-y-1">
            <li>您输入到我们服务中的查询和提示</li>
            <li>账户注册信息（如姓名、电子邮件地址）</li>
            <li>使用数据（如访问时间、使用频率）</li>
            <li>设备信息（如IP地址、浏览器类型）</li>
          </ul>
        </section>

        <section className="mb-6">
          <h3 className="text-xl font-medium text-card-foreground/90 mb-2">2. 信息使用</h3>
          <p className="text-muted-foreground">
            智源南狮服务团队使用收集的信息来提供、维护和改进我们的服务，包括：
          </p>
          <ul className="list-disc pl-5 text-muted-foreground space-y-1 mt-2">
            <li>处理和响应您的查询</li>
            <li>改进AI模型的性能和准确性</li>
            <li>防止滥用和确保服务安全</li>
            <li>发送服务通知和更新</li>
          </ul>
        </section>

        <section className="mb-6">
          <h3 className="text-xl font-medium text-card-foreground/90 mb-2">3. 数据共享</h3>
          <p className="text-muted-foreground">
            智源南狮服务团队不会出售您的个人信息。在以下情况下，我们可能会共享信息：
          </p>
          <ul className="list-disc pl-5 text-muted-foreground space-y-1 mt-2">
            <li>为了遵守法律要求或响应法律程序</li>
            <li>为了保护我们或用户的权利和财产</li>
            <li>与服务提供商（如托管服务）共享必要信息</li>
          </ul>
        </section>

        <section className="mb-6">
          <h3 className="text-xl font-medium text-card-foreground/90 mb-2">4. 数据安全</h3>
          <p className="text-muted-foreground">
            智源南狮服务团队采取合理的安全措施保护您的信息，但请注意没有任何互联网传输或电子存储方法是100%安全的。
          </p>
        </section>

        <section>
          <h3 className="text-xl font-medium text-card-foreground/90 mb-2">5. 您的权利</h3>
          <p className="text-muted-foreground">
            根据适用法律，您可能有权访问、更正或删除我们持有的您的个人信息。如需行使这些权利，请联系我们。
          </p>
        </section>
      </div>

      <div className="bg-card shadow rounded-lg p-6">
        <h2 className="text-2xl font-semibold text-card-foreground mb-4">用户政策</h2>
        
        <section className="mb-6">
          <h3 className="text-xl font-medium text-card-foreground/90 mb-2">1. 可接受使用</h3>
          <p className="text-muted-foreground mb-4">
            您同意不以任何非法或有害的方式使用智源南狮服务团队的AI服务，包括但不限于：
          </p>
          <ul className="list-disc pl-5 text-muted-foreground space-y-1">
            <li>生成非法、诽谤性或有害内容</li>
            <li>侵犯他人知识产权</li>
            <li>进行欺诈活动</li>
            <li>干扰服务的正常运行</li>
          </ul>
        </section>

        <section className="mb-6">
          <h3 className="text-xl font-medium text-card-foreground/90 mb-2">2. 内容责任</h3>
          <p className="text-muted-foreground">
            AI生成的内容可能不准确或不适当。您有责任评估内容的适用性并自行承担使用风险。智源南狮服务团队对AI生成的内容不承担责任。
          </p>
        </section>

        <section className="mb-6">
          <h3 className="text-xl font-medium text-card-foreground/90 mb-2">3. 账户安全</h3>
          <p className="text-muted-foreground">
            您有责任维护账户凭据的机密性。对通过您账户进行的任何活动，您将承担全部责任。
          </p>
        </section>

        <section className="mb-6">
          <h3 className="text-xl font-medium text-card-foreground/90 mb-2">4. 服务变更</h3>
          <p className="text-muted-foreground">
            智源南狮服务团队保留随时修改或终止服务的权利，恕不另行通知。我们对因服务变更导致的任何损失不承担责任。
          </p>
        </section>

        <section>
          <h3 className="text-xl font-medium text-card-foreground/90 mb-2">5. 联系我们</h3>
          <p className="text-muted-foreground">
            如对本政策有任何疑问，请通过 ykongco@qq.com 与我们联系。
          </p>
        </section>
      </div>

      <div className="mt-8 text-center text-muted-foreground text-sm">
        <p>© 2025 智源南狮团队. 保留所有权利.</p>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;