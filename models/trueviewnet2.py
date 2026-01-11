import torch
import torch.nn as nn
import torch.nn.functional as F

# Depthwise Separable Convolution
class DSConv(nn.Module):
    def __init__(self, in_ch, out_ch, stride=1):
        super().__init__()
        self.depthwise = nn.Conv2d(in_ch, in_ch, kernel_size=3, stride=stride, padding=1, groups=in_ch, bias=False)
        self.pointwise = nn.Conv2d(in_ch, out_ch, kernel_size=1, bias=False)
        self.bn = nn.BatchNorm2d(out_ch)
        self.act = nn.ReLU(inplace=True)
    def forward(self, x):
        x = self.depthwise(x)
        x = self.pointwise(x)
        x = self.bn(x)
        return self.act(x)

# Patch-level branch
class PatchBranchLite(nn.Module):
    def __init__(self, in_ch=128):
        super().__init__()
        self.conv = nn.Sequential(
            nn.Conv2d(in_ch, 64, 3, padding=1),
            nn.BatchNorm2d(64),
            nn.ReLU(inplace=True),
            nn.Conv2d(64, 32, 3, padding=1),
            nn.BatchNorm2d(32),
            nn.ReLU(inplace=True),
        )
        self.classifier = nn.Conv2d(32, 1, 1)

    def forward(self, x):
        feat = self.conv(x)
        patch_scores = self.classifier(feat)
        return patch_scores

# TrueViewNet Lite
class TrueViewNet_Lite(nn.Module):
    def __init__(self):
        super().__init__()
        self.front = nn.Sequential(
            nn.Conv2d(3, 16, 3, padding=1, bias=False),
            nn.BatchNorm2d(16),
            nn.ReLU(inplace=True)
        )

        self.stage1 = DSConv(16, 32, stride=2)
        self.stage2 = DSConv(32, 64, stride=2)
        self.stage3 = DSConv(64, 128, stride=2)

        self.global_pool = nn.AdaptiveAvgPool2d(1)
        self.patch_branch = PatchBranchLite(128)
        self.fc = nn.Sequential(
            nn.Linear(128, 64),
            nn.ReLU(inplace=True),
            nn.Dropout(0.3),
            nn.Linear(64, 1)
        )

    def forward(self, x):
        x = self.front(x)
        x = self.stage1(x)
        x = self.stage2(x)
        x = self.stage3(x)

        global_feat = self.global_pool(x).flatten(1)
        out_class = self.fc(global_feat)
        out_patch = self.patch_branch(x)
        return out_class, out_patch
