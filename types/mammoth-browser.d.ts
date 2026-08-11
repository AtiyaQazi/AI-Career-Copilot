declare module "mammoth/mammoth.browser" {
  const mammoth: {
    extractRawText(options: {
      arrayBuffer?: ArrayBuffer;
      buffer?: Buffer;
    }): Promise<{
      value: string;
      messages: unknown[];
    }>;
  };

  export default mammoth;
}
